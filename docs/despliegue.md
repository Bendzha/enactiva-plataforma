# Despliegue

Cómo se pone esta plataforma en un servidor. Describe lo que el código **exige** hoy; lo que
todavía no está decidido está marcado como abierto y no se inventa aquí.

> **Lo que falta para publicar de verdad:** el dominio de ENACTIVA y el acceso a su DNS (SPEC Q1),
> el hosting —la clienta mencionó **HostNet** (Q13)— y el **texto legal aprobado** del aviso de
> privacidad y de los términos (Q3). Lo último no es un detalle: la plataforma guarda texto libre
> de una persona sobre otra identificada, y los dos textos que hay son **borradores del equipo**.
> Hasta que ENACTIVA apruebe los definitivos, esto se despliega en un entorno de prueba, no al
> público.

> **El despliegue de prueba para TRL5** (2026-12-01) está más abajo, en «Netlify + Render + Neon»:
> es el paso a paso concreto de lo que hay publicado hoy. Lo de aquí arriba son las reglas que
> valen para cualquier servidor.

---

## Qué se despliega

Seis procesos y un sitio estático (ADR-0007):

| Proceso | Puerto por defecto | Base de datos | ¿Público? |
| --- | --- | --- | --- |
| `api-gateway` | 3000 | — | **Sí, el único** |
| `auth-service` | 3101 | — | No |
| `identity-service` | 3102 | `identity_db` | No |
| `learning-service` | 3103 | `learning_db` | No |
| `matching-service` | 3104 | `matching_db` | No |
| `web` (Vite) | — | — | Sí, archivos estáticos |

La web habla **solo** con el gateway. Los cuatro servicios no se exponen: el gateway es la puerta
de calle y además bloquea cualquier ruta que contenga `/interno/`, que es como conversan entre
ellos. Ese bloqueo es la segunda línea, no la primera: **los servicios no deben ser alcanzables
desde fuera**, ni siquiera para llegar a su `/health`.

---

## Requisitos del servidor

- **Node** en la versión de [`.nvmrc`](../.nvmrc) y **pnpm** (ver `packageManager` en
  [`package.json`](../package.json)).
- **PostgreSQL 18**.
- Un **servidor SMTP** real. En local es Mailpit, que no manda nada a internet (ADR-0004); en el
  servidor hace falta uno de verdad, con SPF y DKIM del dominio de ENACTIVA (Q1) para que las
  invitaciones no caigan en spam.
- **HTTPS**, con un proxy inverso (Nginx, Caddy o el que ofrezca el hosting) delante del gateway.

---

## Construir

```bash
pnpm install --frozen-lockfile
pnpm build
```

`pnpm build` deja cada servicio en su `dist/` y la web en `apps/web/dist`. Cada servicio arranca
con su propio script:

```bash
pnpm --filter api-gateway start      # node dist/main.js
```

La web son archivos estáticos: los sirve el proxy inverso, no Node. **Se construye apuntando al
gateway público**, porque la URL de la API se incrusta en el bundle:

```bash
VITE_API_URL=https://api.ejemplo.cl pnpm --filter web build
```

---

## Configuración

Todas las variables están documentadas en [`.env.example`](../.env.example). Un solo `.env` en la
raíz lo leen los seis procesos, a propósito: el secreto del JWT tiene que ser **el mismo** en
todos, y mantener seis copias de la misma variable es la mejor forma de que se desincronicen sin
que nadie se dé cuenta.

Lo que **cambia** respecto de local:

| Variable | En el servidor |
| --- | --- |
| `NODE_ENV` | `production`. **No es cosmético**: la cookie de refresh sale con `Secure` solo con este valor, y sin él viaja por HTTP en claro |
| `WEB_ORIGIN` | El origen real de la web, con `https://`. Es lo que autoriza CORS con cookies; si no calza, el navegador no manda la cookie y nadie puede entrar |
| `JWT_ACCESS_SECRET`, `REFRESH_TOKEN_PEPPER`, `INTERNO_SECRETO` | Generados para este servidor, mínimo 32 caracteres, distintos entre sí y distintos de los de desarrollo |
| `DATABASE_URL_*` | Las tres bases, cada una con **su** rol y su contraseña propia |
| `URL_*_SERVICE` | Las direcciones internas, alcanzables solo desde el servidor |
| `PROXIES_DELANTE_DEL_GATEWAY` | `1` con un proxy inverso delante. Ver «Proxy inverso» |
| `SMTP_HOST`, `SMTP_PORT`, `CORREO_DESDE` | El servidor de correo real |
| `DEMO_PASSWORD`, `PERMITIR_RESET_DEMO` | **No van.** Ver «Lo que nunca va al servidor» |

Generar un secreto:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

El `.env` **no se versiona** y nunca se ha versionado (ADR-0003). Si el hosting ofrece un gestor
de variables de entorno, mejor ahí que en un archivo.

---

## Base de datos

Tres bases y tres roles, uno por servicio (ADR-0007). El script
[`docker/postgres/00-bases.sql`](../docker/postgres/00-bases.sql) muestra la forma exacta: roles
separados, `REVOKE CONNECT` sobre las bases ajenas, y cada base con su dueño. **No se copia tal
cual**: sus contraseñas son de desarrollo y están en el repositorio.

Dos diferencias con local:

- Los roles **no llevan `CREATEDB`**. Ese permiso existe en local solo porque `prisma migrate dev`
  crea una base sombra para comparar el esquema; en el servidor se usa `migrate deploy`, que no la
  necesita.
- El `REVOKE CONNECT` deja de ser una comodidad y pasa a ser la red de seguridad: aunque alguien
  equivoque un `DATABASE_URL`, el rol de un servicio no puede conectarse a la base de otro.

Migraciones, en cada despliegue y **antes** de arrancar los procesos nuevos:

```bash
pnpm --filter identity-service db:deploy
pnpm --filter learning-service db:deploy
pnpm --filter matching-service db:deploy
```

`db:deploy` es `prisma migrate deploy`: aplica lo que falte y no borra nada. **Nunca** se usa
`db:migrate` ni `db:reset` en un servidor: el primero compara esquemas y puede pedir reescribir, y
el segundo borra la base entera.

### El primer Admin Principal

```bash
pnpm --filter identity-service db:seed
```

Lee `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` del entorno. Esa contraseña **no se escribe en
ningún archivo del repositorio** y se cambia desde la aplicación apenas se entra la primera vez.

---

## Proxy inverso

Lo mínimo que tiene que hacer:

1. Terminar TLS y servir `apps/web/dist` en el dominio de la web.
2. Reenviar la API al gateway, conservando la ruta: la cookie de refresh está acotada a `/auth`,
   así que si el proxy reescribe ese prefijo, deja de viajar y las sesiones se caen al recargar.
3. Mandar `X-Forwarded-For` con la IP de quien pide.
4. **No** publicar los puertos 3101–3104.

Y en el `.env`, **`PROXIES_DELANTE_DEL_GATEWAY=1`**: uno por ese proxy. De ahí sale cuánto de la
cabecera se cree cada proceso, y con eso la IP que ve la aplicación. Importa en dos lados:

- **La auditoría.** Sin el número correcto, todos los registros dicen la dirección del gateway y
  no sirven para saber desde dónde se hizo nada (Ley 21.719).
- **El límite de intentos de login, que es por IP.** Si todas las peticiones parecen venir del
  mismo lugar, deja de proteger una cuenta y pasa a dejar fuera a toda la empresa en cuanto
  alguien escriba mal su contraseña cinco veces.

El número es **cuántos proxies hay delante del gateway**, no cuántos hay en total: los servicios
suman solo el gateway por su cuenta. Poner más de los que hay es peor que poner cero, porque
entonces cualquiera escribe la cabecera y se inventa la IP que quiera.

---

## Respaldos

```bash
pg_dump "$DATABASE_URL_IDENTITY" > identity-AAAA-MM-DD.sql
```

Las tres bases, por separado.

> **Los respaldos no van al repositorio.** `identity_db` contiene los **hashes de contraseña** de
> todas las cuentas y los datos personales de la gente de las empresas cliente. Van a un lugar
> cifrado, fuera de Git, con acceso restringido. Un `.sql` olvidado en una carpeta del proyecto es
> una filtración esperando que alguien haga `git add .`.

La tabla de auditoría es **append-only por un trigger de Postgres** (Ley 21.719): un respaldo no
la reemplaza ni la corrige, y restaurar uno viejo encima de una base viva **pierde** el registro
de todo lo que pasó en medio.

---

## Lo que nunca va al servidor

- **`pnpm demo:reset`**, que borra y recrea las tres bases. Exige `PERMITIR_RESET_DEMO=si` en el
  `.env` justamente para que no pueda correr por accidente; esa línea no existe en el servidor.
- **Las cuentas de demo** (`docs/DEMO.md`) y `DEMO_PASSWORD`. Son de juguete, su contraseña está
  escrita en un archivo del repositorio y todas la comparten.
- **Mailpit.** Captura los correos sin mandarlos: en el servidor, las invitaciones no llegarían a
  nadie.

---

## Comprobar que quedó bien

```bash
curl https://api.ejemplo.cl/health          # 200, dice qué servicio contestó
curl https://api.ejemplo.cl/identity/interno/sesiones/actual   # 404: nunca se expone
curl -I https://api.ejemplo.cl              # sin cabeceras de servidor de desarrollo
```

Y en el navegador, iniciando sesión: la cookie `refresh_token` tiene que aparecer con **`Secure`**,
`HttpOnly`, `SameSite=Lax` y `Path=/auth`. Si falta `Secure`, `NODE_ENV` no quedó en `production`.

Después, el recorrido de [`docs/DEMO.md`](DEMO.md) sirve igual para verificar un servidor: crear
una empresa, recibir la invitación **en el correo real**, activarla y entrar.

---

# Netlify + Render + Neon (el despliegue de prueba para TRL5)

Lo de arriba vale para cualquier servidor. Esto es **lo que está publicado hoy** y cómo
reproducirlo. Todo en capas gratuitas, decidido el 2026-12-01.

| Pieza | Dónde | Por qué ahí |
| --- | --- | --- |
| La web | **Netlify** | Son archivos estáticos; es para lo que sirve |
| Los cinco servicios | **Render**, un solo servicio | Ver abajo |
| Las tres bases | **Neon** | El Postgres gratuito de Render se borra a los 30 días |
| El correo | **Brevo** por SMTP | No exige dominio propio para empezar |

## Por qué un solo servicio y no cinco

En el plan gratuito de Render cada servicio **se duerme** tras un rato sin visitas y tarda cerca
de un minuto en despertar. Con los cinco separados, la primera visita del día despierta al
gateway, que llama a auth —también dormido—, que llama a identity —también—, y la petición se
cae esperando mucho antes de que terminen.

Por eso existe [`apps/servidor-unico`](../apps/servidor-unico): un proceso que arranca los cinco
Nest adentro, cada uno con su módulo, su base y su puerto, y publica **solo el gateway**. Los
otros cuatro escuchan en `127.0.0.1`. No cambia la arquitectura (ADR-0007), cambia en cuántos
procesos del sistema operativo entra; los e2e del gateway ya la levantaban así desde hace meses.

Medido con las tres bases conectadas: **127 MB**, cómodo dentro de los 512 MB del plan gratuito.

## 1. Las bases, en Neon

Crea un proyecto y **tres bases**: `identity_db`, `learning_db`, `matching_db`. Si tu plan solo
permite una, crea tres **esquemas** y agrega `?schema=identity` (y los otros dos) al final de
cada URL: Prisma respeta ese parámetro y cada servicio se queda en el suyo.

> Con esquemas se conserva la separación lógica pero **se pierde el aislamiento por rol**: hoy,
> en local, el rol de un servicio no puede ni conectarse a la base de otro. Si Neon te deja
> crear un rol por base, úsalo y mantén la propiedad.

Guarda las tres cadenas de conexión: son `DATABASE_URL_IDENTITY`, `_LEARNING` y `_MATCHING`.

## 2. El correo, en Brevo

Verifica un remitente en su panel y crea una clave SMTP. El servicio ya soporta autenticación:

```
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=2525          # Render no bloquea este puerto
SMTP_USER=<el de Brevo>
SMTP_PASS=<la clave SMTP, no la del panel>
CORREO_DESDE=ENACTIVA <el remitente verificado>
```

> **Esto va a caer en spam a menudo.** Enviar «desde» un Gmail a través de otro servidor es
> justo lo que los filtros castigan: el dominio del remitente no autoriza a Brevo a enviar por
> él. Funciona para probar, pero si de la prueba depende que la gente reciba su invitación,
> un dominio propio con SPF y DKIM cambia el resultado (es la Q1, todavía abierta).

## 3. El backend, en Render

Hay un [`render.yaml`](../render.yaml) en la raíz: desde Render, **New → Blueprint**, apuntando
al repositorio. Render crea el servicio y **pide los secretos**, que así no pasan por el
repositorio. Lo que te va a preguntar:

| Variable | Qué poner |
| --- | --- |
| `WEB_ORIGIN` | La URL de Netlify, con `https://` y sin barra final |
| `DATABASE_URL_*` | Las tres de Neon |
| `SEED_ADMIN_EMAIL` / `_PASSWORD` | El primer Admin Principal. Cámbiale la contraseña al entrar |
| `DEMO_PASSWORD` | **Una contraseña nueva.** Ver el aviso de abajo |
| `SMTP_USER` / `SMTP_PASS` / `CORREO_DESDE` | Los de Brevo |

Los tres secretos de sesión (`JWT_ACCESS_SECRET`, `REFRESH_TOKEN_PEPPER`, `INTERNO_SECRETO`) los
genera Render solo.

> ⚠️ **No uses la contraseña de demo que está en `docs/DEMO.md`.** Este repositorio es público y
> el seed crea también un Admin Principal de demostración: con esa contraseña, cualquiera que
> lea el repositorio entra al sistema publicado y administra el piloto entero. Pon una distinta
> en `DEMO_PASSWORD` y no la escribas en ningún archivo.

El servicio quedó como `enactiva-api-hqgk` porque `enactiva-api` ya estaba tomado en Render: la
URL real es `https://enactiva-api-hqgk.onrender.com` y es la que lleva `netlify.toml`. Si la
tuya es otra, corrige esas seis líneas.

## 4. La web, en Netlify

**New site → Import from Git**, apuntando al mismo repositorio. El
[`netlify.toml`](../netlify.toml) ya trae el comando de construcción, la carpeta publicada y los
reenvíos; no hay que configurar nada a mano.

### Por qué los reenvíos y no una URL directa

La cookie de sesión es `SameSite=Lax`, así que el navegador **no la manda** a un dominio distinto
del de la página. Si la web llamara directo a `onrender.com`, se podría entrar y al recargar
todo el mundo aparecería desconectado.

Netlify reenvía `/auth`, `/identity`, `/learning`, `/matching` y `/datos` al backend **con la
ruta intacta**, así que para el navegador la API vive en el mismo dominio que la web y la cookie
es de primera parte. Las rutas no se montan bajo `/api/*` a propósito: la cookie está acotada a
`Path=/auth` y bajo otro prefijo dejaría de calzar.

Por eso `VITE_API_URL` va **vacío**: la web llama a su propio origen. Si esa variable se borra,
el bundle vuelve a apuntar a `localhost:3000` y la página publicada no habla con nadie.

## 5. Comprobar que quedó bien

```bash
curl -s https://TU-SITIO.netlify.app/health
```

Tiene que contestar `{"status":"ok","servicio":"api-gateway"}`. Si contesta el HTML de la página,
los reenvíos no se aplicaron.

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://TU-SITIO.netlify.app/identity/interno/temas
```

**404**: las rutas internas no se exponen ni a través del reenvío.

Y en el navegador, iniciando sesión: la cookie `refresh_token` tiene que aparecer con `Secure`,
`HttpOnly`, `SameSite=Lax` y `Path=/auth`, **en el dominio de Netlify**. Después recarga la
página: si sigues dentro, el reenvío está bien puesto. Si te saca, no lo está.

## Lo que hay que saber de esta configuración

- **La primera visita después de un rato tarda cerca de un minuto.** Es el plan gratuito de
  Render despertando. Si vas a mostrarlo en vivo, entra cinco minutos antes.
- **Las migraciones corren en el build**, no al arrancar: si una falla, el despliegue se detiene
  y la versión anterior sigue en pie.
- **El seed de demostración vuelve a correr en cada despliegue.** Es idempotente: repone las
  cuentas de demo y no duplica nada, pero también **repone lo que hayas borrado** de ellas.
- **Los datos de demo y las personas reales conviven en la misma base.** Cada empresa solo ve lo
  suyo, pero el Admin Principal de demostración ve el piloto completo. Es la razón por la que su
  contraseña no puede ser la del repositorio.
