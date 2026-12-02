import { Logger, type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

/**
 * Los cinco servicios en un solo proceso.
 *
 * **No reemplaza a la arquitectura** (ADR-0007): cada servicio sigue siendo su propio Nest, con
 * su módulo, su base y su puerto. Lo único que cambia es que comparten el proceso del sistema
 * operativo, que es lo que cobran los hosts.
 *
 * Existe por una razón concreta y medible: en un plan gratuito cada servicio se duerme por
 * inactividad. Con cinco separados, la primera visita despierta al gateway, que llama a auth,
 * que también está dormido, que llama a identity, que también: la petición se cae esperando
 * mucho antes de que terminen de arrancar. Con uno solo se duerme y despierta una cosa.
 *
 * Que esto funciona ya estaba demostrado: los e2e del gateway levantan identity, learning y
 * matching en el mismo proceso desde hace meses.
 *
 * Los cuatro servicios internos escuchan **solo en 127.0.0.1**. El host publica un único puerto
 * —el del gateway— pero no se depende de eso: las rutas `/interno/*` no deben ser alcanzables
 * desde fuera ni por accidente.
 */

const LOCAL = '127.0.0.1';

/** Los mismos puertos que en desarrollo, para que un log diga lo mismo aquí y en tu máquina. */
const PUERTOS = {
  auth: Number(process.env.PORT_AUTH ?? 3101),
  identity: Number(process.env.PORT_IDENTITY ?? 3102),
  learning: Number(process.env.PORT_LEARNING ?? 3103),
  matching: Number(process.env.PORT_MATCHING ?? 3104),
};

/**
 * Cada servicio lee las URL de los demás **al importar** su módulo de configuración, así que
 * hay que fijarlas antes del primer `import()`. Se respeta lo que venga del entorno: si alguien
 * apunta a otro lado a propósito, manda su decisión.
 */
function fijarEntorno(): number {
  process.env.URL_AUTH_SERVICE ??= `http://${LOCAL}:${PUERTOS.auth}`;
  process.env.URL_IDENTITY_SERVICE ??= `http://${LOCAL}:${PUERTOS.identity}`;
  process.env.URL_LEARNING_SERVICE ??= `http://${LOCAL}:${PUERTOS.learning}`;
  process.env.URL_MATCHING_SERVICE ??= `http://${LOCAL}:${PUERTOS.matching}`;

  // El host asigna el puerto público por `PORT` y espera que escuchemos ahí.
  const publico = Number(process.env.PORT ?? process.env.PORT_GATEWAY ?? 3000);
  process.env.PORT_GATEWAY = String(publico);
  return publico;
}

async function levantar(
  nombre: string,
  cargar: () => Promise<unknown>,
  puerto: number,
): Promise<INestApplication> {
  const { AppModule } = (await cargar()) as { AppModule: unknown };
  const app = await NestFactory.create(AppModule as never, { logger: ['error', 'warn', 'log'] });
  app.enableShutdownHooks();
  await app.listen(puerto, LOCAL);
  new Logger(nombre).log(`Escuchando en http://${LOCAL}:${puerto}`);
  return app;
}

async function arrancar(): Promise<void> {
  const puertoPublico = fijarEntorno();

  // identity va primero: los otros tres le preguntan por el estado de la sesión, y uno que
  // arranque antes que él fallaría sus primeras peticiones.
  await levantar(
    'identity-service',
    () => import('identity-service/dist/app.module.js'),
    PUERTOS.identity,
  );
  await Promise.all([
    levantar('auth-service', () => import('auth-service/dist/app.module.js'), PUERTOS.auth),
    levantar(
      'learning-service',
      () => import('learning-service/dist/app.module.js'),
      PUERTOS.learning,
    ),
    levantar(
      'matching-service',
      () => import('matching-service/dist/app.module.js'),
      PUERTOS.matching,
    ),
  ]);

  // El gateway va último y es el único que escucha hacia fuera. Se configura con su propia
  // función y no con una copia: así lo que se publica es exactamente lo que prueban sus tests.
  const { AppModule } = await import('api-gateway/dist/app.module.js');
  const { configurarGateway } = await import('api-gateway/dist/configurar.js');
  const gateway = await NestFactory.create(AppModule as never, { bodyParser: false });
  configurarGateway(gateway);
  gateway.enableShutdownHooks();
  await gateway.listen(puertoPublico);

  new Logger('servidor-unico').log(`La plataforma responde en el puerto ${puertoPublico}`);
}

await arrancar().catch((error: unknown) => {
  // Sin esto el proceso quedaría vivo y mudo, y el host lo daría por sano.
  new Logger('servidor-unico').error('No se pudo arrancar la plataforma', error);
  process.exit(1);
});
