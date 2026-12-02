/**
 * Lo que este proceso importa de los cinco servicios **ya compilados**.
 *
 * Se declara a mano porque `nest build` no emite declaraciones: sin esto, TypeScript no sabría
 * resolver `identity-service/dist/app.module.js`. El tipo es deliberadamente opaco —lo único que
 * se hace con cada módulo es pasárselo a `NestFactory`— así que no hay nada que ganar
 * describiéndolo mejor, y sí algo que perder: una declaración que miente envejece peor que una
 * que no promete nada.
 */
declare module 'identity-service/dist/app.module.js' {
  export const AppModule: unknown;
}
declare module 'auth-service/dist/app.module.js' {
  export const AppModule: unknown;
}
declare module 'learning-service/dist/app.module.js' {
  export const AppModule: unknown;
}
declare module 'matching-service/dist/app.module.js' {
  export const AppModule: unknown;
}
declare module 'api-gateway/dist/app.module.js' {
  export const AppModule: unknown;
}
declare module 'api-gateway/dist/configurar.js' {
  import type { INestApplication } from '@nestjs/common';
  export function configurarGateway(app: INestApplication): void;
}
