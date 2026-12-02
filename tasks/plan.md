# Plan de implementación — Slices 0, 1 y 2

**Referencias:** `docs/specs/SPEC.md`, `docs/decisions/0001`–`0004`.
**Regla:** cada tarea deja el proyecto compilando y con tests en verde; una tarea ≈ un commit.

## Estado (actualizado 2026-11-10)
- ✅ **Slice 0 completo** (T0.1 a T0.10, PR #1 a #10).
- ✅ **Slice 1 completo**: T1.2 a T1.10 mergeadas (PR #11 y #12).
- ✅ **Slice 2 completo**: T2.1 a T2.5 mergeadas (PR #13).
- ✅ **Slice 3 completo** (MVP 1): T3.1 a T3.5 mergeadas (PR #15).
- ✅ **Migración a microservicios** (ADR-0007): fases **M0, M1 y M2 listas**. El monolito ya no existe y la web corre sobre el gateway.
- ✅ **Slice 4 completo** (T4.1 a T4.5): catálogo de temas y perfil corporativo en `identity-service`.
- ✅ **Métricas de intereses** (compromiso del acta): el panel de RRHH y el global de ENACTIVA ya muestran perfiles completos, oferta, demanda y brechas.
- ✅ **Slice 5 completo** (T5.1 a T5.5): talleres convocados, inscripciones y disponibilidad, ya en `learning-service`.
- ✅ **Slice 6 completo** (T6.1 a T6.6): el mazo del swipe, el score de afinidad y las decisiones, en `matching-service`.
- ✅ **Slice 7 completo** (T7.1 a T7.3): la agenda de cada persona y los recordatorios por correo.
- ✅ **Exportación y supresión de datos por usuario** (Ley 21.719, criterio 7 de SPEC §10): cada persona se lleva sus datos y borra su cuenta desde «Mi perfil», orquestado en el gateway.
- ✅ **Slice 8 completo** (T8.1 a T8.7): estrellas, referencias firmadas, tokens, puntuación del match y el cuarto criterio del score.
- ✅ **Correcciones de la reunión del 2026-10-29** (PR #35, mergeado): login «ENACTIVA Match», recuperar contraseña, lista de asistencia, tokens nuevos, tokens privados, temas solo de RRHH y los roles renombrados en pantalla. Detalle más abajo.
- ✅ **Slice 10 completo** (T10.1 a T10.7): solicitudes a RRHH para proponer un taller y para pasar a «quien enseña».
- ✅ **Slice 11 completo** (T11.1 a T11.6): cada empresa pinta su propio entorno con su logo y sus colores (ADR-0011).
- ✅ **RRHH administra y no participa** (2026-11-11): su entorno queda separado del de quien enseña y quien aprende, en el menú **y** en los servicios.
- ✅ **Slice 12 completo** (T12.1 a T12.5): dos documentos legales con su versión, y re-aceptación al entrar cuando cambian.
- ✅ **Slice 13 completo** (T13.1 a T13.4): el dashboard del Admin Principal muestra las puntuaciones de los matches y las estrellas promediadas, empresa por empresa. **Con esto los siete criterios de éxito de SPEC §10 están cumplidos.**
- ✅ **Sesión endurecida** (S.1 a S.3, 2026-11-16): «mantener sesión iniciada» en el login, desmarcada por omisión. Sin marcarla, la sesión muere al cerrar el navegador; antes sobrevivía siempre, para todo el mundo.
- ✅ **Fase M4 completa** (2026-11-16): CI con un job por servicio y `docs/despliegue.md`. **Con esto el plan queda sin tareas pendientes**: lo que falta para publicar no es código, es la revisión legal (Q3), el dominio (Q1) y el hosting (Q13).
- ✅ **Mejoras pedidas el 2026-12-01:** el ojito para ver la contraseña en el login, la activación y el restablecimiento; **RRHH activa y desactiva las cuentas de quien participa** de su empresa (SPEC §2 y §3.7); y la versión móvil, que se revisó pantalla por pantalla a 375 px. Dos roturas reales: las pestañas del menú se salían de la pantalla y la última no se podía pulsar, y la caja del logo en «Entorno» no contenía la imagen —un logo alto se salía 158 px por abajo— porque usaba `max-height: 100%` dentro de una grilla.
- 🔎 **Revisión completa del sistema (2026-11-17).** Se repasó la SPEC entera contra el código. Lo que se corrigió: el aviso de privacidad prometía un registro de **lecturas** que no existe (versión `2026-11-17-borrador`, todos la vuelven a aceptar); guardar la lista de asistencia sin cerrarla se auditaba como `LEER` siendo una escritura; publicar un taller sobre un tema **archivado** solo lo impedía la pantalla, ahora también el servidor; y se sacó del login el correo `contacto@enactiva.cl`, que el equipo había inventado. Más seis puntos de documentación desactualizada.
- ⏸️ **«RRHH crea y elimina talleres»** **[C, 2026-10-29]** **no se construye** **[E, 2026-11-17]**: RRHH administra el catálogo de temas y la ficha la publica quien dicta. **Contradice lo que pidió la clienta y hay que confirmárselo.** Ver SPEC §3.2.
- ⚠️ **Riesgo conocido: nadie puede cancelar un taller**, tampoco quien lo dicta. Si uno se cae, la gente sigue inscrita y los recordatorios salen igual; lo mismo con los talleres futuros de alguien que elimina su cuenta. Es lo primero que habría que construir antes de un uso real.
- 🟠 **El 2026-10-29 la clienta corrigió sobre el sistema funcionando** (`docs/reuniones/2026-10-29-reunion-karina.md`). No cambia la forma del producto: ajusta reglas y pantallas. Lo que trajo trabajo nuevo son las **solicitudes a RRHH** y la **personalización por empresa** (ADR-0011), que **revierte** una decisión del equipo que estaba en «Fuera de alcance».
- ✅ **El criterio 5 de SPEC §10 era el único de los siete sin cumplir; el Slice 13 lo cerró el 2026-11-16.** Reescrito el 2026-11-10 con lo que contestó la clienta: el dashboard va **dentro del admin de Karina** y **no se exporta**. Importa para la defensa.
- 📄 **Los dos textos legales son borradores del equipo** y necesitan revisión legal: el aviso de privacidad y los términos y condiciones, los dos en `2026-11-borrador` (Slice 12). El aviso ya declara las referencias y los tokens, que la SPEC §3.5 exige y el Slice 8 guarda.
- 🔴 **El 2026-09-29 la clienta cambió el alcance** (ADR-0008): la plataforma no aloja clases. Cae la subida de contenidos; aparecen la ficha del taller, el cupo, la ubicación, la disponibilidad, la agenda y los recordatorios.
- 🎮 **Segundo eje del producto** (WhatsApp de la clienta, 2026-09-29, ADR-0009): valoración del encuentro con estrellas, referencias públicas y tokens de reconocimiento. "Match corporativo + gamificación corporativa". Es el Slice 8.
- 🟢 **El 2026-10-13 la clienta cerró el alcance** (ADR-0010): se elimina el modelo de evaluación —etapas, rúbrica, logro, delta, mediciones y tests—. *"Lo mejor es que sea sólo conectar y convocar"*. Cae el Slice 9 completo.
- ✅ También quedó cerrado: el producto se llama **ENACTIVA**, el código mantiene `curso` y `capacitador`, el match lo puntúan ambas partes, las 4 estrellas son fijas, las referencias se moderan y los tokens solo se cuentan.
- ❓ **Lo que sigue abierto no frena construir**: los textos legales (Q3, bloquea **publicar**), el dominio (Q1), el enlace con la web y HostNet (Q13), el modelo comercial (Q14) y si en un taller de varias sesiones se pasa lista por sesión (Q20, diferido). **Q21, Q22 y Q23 quedaron cerradas el 2026-11-10.**
- 👀 La plataforma se abre en http://localhost:5173: ver "Levantar la plataforma en local" en el README.

**En un PC nuevo:** Docker Desktop → `docker compose up -d --wait` → `pnpm install` → copiar `.env.example` a `.env` y completar los secretos → `pnpm --filter identity-service db:deploy` → `pnpm --filter identity-service db:seed` → `pnpm test`.

---

# Migración a microservicios

Referencia: [`docs/decisions/0007-microservicios.md`](../docs/decisions/0007-microservicios.md).
**Regla:** cada fase termina con el sistema funcionando de punta a punta y `main` demostrable.
Ninguna fase empieza sin confirmación.

## Fase M0 — Estructura base ✅
**Resultado:** los cinco procesos arrancan y responden `/health`; el monolito sigue intacto en el puerto 3000.

| # | Tarea | Estado |
|---|---|---|
| M0.1 | ADR-0007 con el corte de datos, la caché de sesión y lo que se pierde | ✅ |
| M0.2 | `packages/service-kit`: guard global, acotado por empresa, caché de estado de sesión, `X-Request-Id`, contexto entre servicios y configuración | ✅ 46 tests |
| M0.3 | `auth-service`, `identity-service`, `learning-service`, `matching-service` y `api-gateway` como apps Nest independientes | ✅ 3 e2e cada una |
| M0.4 | Una base y un rol por servicio en Postgres, con `REVOKE CONNECT` sobre las demás | ✅ verificado |
| M0.5 | `schema.prisma` y `prisma.config.ts` por servicio, sin tablas todavía | ✅ |
| M0.6 | `.env` único en la raíz y CI que crea las bases nuevas | ✅ |

## Fase M1 — Mover lo ya construido (Slices 0 a 3) ✅
**Resultado:** el flujo completo (login → crear empresa → invitar → activar → cargar personas) funciona servido por auth-service e identity-service. El monolito sigue intacto y es lo que se demuestra hasta M2.

| # | Tarea | Estado |
|---|---|---|
| M1.1 | Migración inicial de `identity_db` con las tablas del monolito, incluido el trigger append-only de auditoría | ✅ |
| M1.2 | Módulos de empresas, invitaciones, personas, áreas, importación CSV, auditoría y correo en `identity-service` | ✅ |
| M1.3 | Endpoints internos de credenciales y estado de sesión, con secreto compartido | ✅ el hash y el pepper no salen de identity |
| M1.4 | Login, refresh, logout, activación de invitación y `/auth/yo` en `auth-service` | ✅ sin base de datos propia |
| M1.5 | Proveedor real de estado de sesión en los cuatro servicios, con la caché de 30 s | ✅ |
| M1.6 | Adaptador del acotado por empresa sobre el cliente Prisma de `identity-service` | ✅ test de acceso cruzado en verde |
| M1.7 | Migrar los tests del monolito | ✅ 69 en identity, 14 en auth |

**Dos regresiones encontradas y corregidas gracias a los tests portados:**

- Desactivar a un admin no cortaba su sesión al instante, porque la caché de 30 s seguía respondiendo. `AdminsService` ahora la invalida; fuera de identity el corte sigue tardando lo que quede de esa ventana, como dice el ADR.
- `POST /auth/refresh` sin cookie respondía 400 en vez de 401, porque auth mandaba una cadena vacía a identity y fallaba la validación. Ahora responde antes de llamar.

## Fase M2 — API Gateway ✅
**Resultado:** la plataforma funciona en el navegador sobre la arquitectura nueva. El monolito ya no existe.

| # | Tarea | Estado |
|---|---|---|
| M2.1 | Enrutamiento por prefijo (`/auth/*`, `/identity/*`, `/learning/*`, `/matching/*`) | ✅ reenvía cuerpo, cabeceras, cookies y `X-Request-Id` |
| M2.2 | `apps/web` apunta solo al gateway | ✅ verificado en el navegador |
| M2.3 | El gateway toma el puerto 3000 y se elimina `apps/api` | ✅ |

Dos cosas que solo aparecieron al armarlo:

- Express le quita el prefijo a la URL cuando se monta con `app.use(prefijo, ...)`, así que `/auth/login` llegaba a auth-service como `/login`. El gateway filtra por ruta en vez de montar.
- El gateway arranca **sin body parser**. Si Nest leyera el cuerpo primero, el stream llegaría consumido al servicio y cualquier POST se colgaría.

## Fase M3 — Seguir el desarrollo en los servicios
Slice 4 (temas y perfiles) → `identity-service`. Slices 5 y 7 (cursos, contenidos, rúbrica, mediciones) → `learning-service`. Slice 6 (matching) → `matching-service`.
A diseñar antes de empezar: el mazo del swipe deja de ser una consulta SQL y pasa a componerse con llamadas a identity y learning (ADR-0007).

## Fase M4 — CI/CD y cierre ✅
**Resultado:** CI reparte el trabajo en jobs —calidad, web y paquetes, y uno por servicio— y
existe un README de despliegue. La exportación y supresión de datos por usuario ya estaba hecha
(ver "Ley 21.719" más abajo).

| # | Tarea | Criterio de aceptación |
|---|---|---|
| M4.1 | Un job por servicio, cada uno con su Postgres y su Mailpit | ✅ los e2e dejan de compartir base; Actions dice qué servicio falló |
| M4.2 | Lint, formato, tipos y build en un job aparte, sin base | ✅ falla temprano sin esperar a que levanten los contenedores |
| M4.3 | Un solo check (`CI`) que resuma a todos, para la protección de rama | ✅ verde solo si lo están todos |
| M4.4 | Nadie puede agregar un workspace con tests y dejarlo fuera del pipeline | ✅ `tools/ci/cobertura-de-ci.mjs`, que corre en el job de calidad |
| M4.5 | README de despliegue: secretos, bases, proxy inverso, respaldos y lo que nunca se sube | ✅ `docs/despliegue.md` |

**Un error que apareció escribiéndolo:** el gateway mandaba `X-Forwarded-For` desde siempre —su
comentario decía que era para auditar la IP de quien pide— pero **ningún proceso leía la
cabecera**, porque a Express hay que decirle en cuántos saltos confía. Así que la auditoría
guardaba la dirección del gateway, y el límite de intentos de login, que es **por IP**, contaba
los intentos de todo el mundo como si vinieran de uno solo: detrás de un proxy habría dejado
fuera a la empresa entera en vez de proteger una cuenta. Se arregla con
`PROXIES_DELANTE_DEL_GATEWAY`, que por omisión es lo conservador.

---

## Slice 0 — Base mínima segura
**Demo interna:** un Admin Principal inicia sesión y llega a una pantalla "Empresas" vacía. Un usuario sin permiso recibe 403.

| # | Tarea | Criterio de aceptación | Verificación |
|---|---|---|---|
| T0.1 | Esqueleto del monorepo: pnpm workspaces, `tsconfig.base`, ESLint/Prettier, `.nvmrc` (Node 24), `.gitignore`, `.env.example` | `pnpm install` y `pnpm lint` pasan | local |
| T0.2 | `docker-compose.yml` con Postgres y Mailpit | `docker compose up -d` levanta ambos | healthcheck |
| T0.3 | `apps/api` NestJS con `GET /health` y Vitest + Supertest (ADR-0005) | e2e de `/health` en verde | `pnpm --filter api test:e2e` |
| T0.4 | Prisma: migración inicial con `Empresa`, `Usuario`, `UsuarioRol`, `TokenAcceso`, `RegistroAuditoria` + seed de Admin Principal leído de variables de entorno | `migrate dev` y `db seed` corren limpios | test que consulta el admin sembrado |
| T0.5 | `packages/shared`: enums y esquema Zod de login | importable desde api y web | typecheck |
| T0.6 | Login: bcrypt, access JWT + refresh rotado en cookie, throttling, auditoría de `LOGIN` / `LOGIN_FALLIDO` | credencial válida → 200; inválida → 401 y registro de auditoría | e2e |
| T0.7 | Guard global JWT + `@RequierePermiso` + mapa de permisos + contexto por request | sin token 401; sin permiso 403; con permiso 200; endpoint sin decorador rechazado | e2e + unit del mapa |
| T0.8 | Extensión Prisma de scoping por empresa | usuario de empresa A no obtiene filas de B | e2e con dos empresas sembradas |
| T0.9 | `apps/web`: Vite + TS + Tailwind + shadcn/ui, tokens de color, TanStack Query, página de login, rutas protegidas por permiso | login lleva a "Empresas"; ruta sin permiso redirige | RTL + prueba manual en navegador |
| T0.10 | GitHub Actions: install, lint, typecheck, test (con servicio Postgres) | PR de prueba en verde | Actions |

## Slice 1 — Empresas de punta a punta (primera demo a la clienta)
**Demo:** Karina entra, ve las empresas con su estado, agrega una, el contacto RRHH recibe la invitación (visible en Mailpit en la demo local), ve la ficha y la activa a mano. Todo queda auditado.

| # | Tarea | Criterio de aceptación | Verificación |
|---|---|---|---|
| T1.1 | ~~Migración de `Empresa.activadaAt/activadaPorId` y `Usuario.nivelAdmin`~~ — adelantada a T0.4 (el seed del Admin Principal necesita `nivelAdmin`) | — | — |
| T1.2 | `GET /empresas`: nombre, rubro, estado, personas activas | Admin 200; RRHH/Capacitador/Estudiante 403 | e2e |
| T1.3 | `POST /empresas` {nombre, rubro, emailRrhh}: en una transacción crea Empresa (`ONBOARDING_PENDIENTE`) + Usuario RRHH (`INVITADO`) + token de invitación; audita `CREAR` | datos inválidos 400; email ya existente 409; éxito 201 | e2e |
| T1.4 | `MailerService` + plantilla de invitación; envío después del commit | correo llega a Mailpit con link de activación | e2e consultando la API de Mailpit |
| T1.5 | `POST /empresas/:id/invitacion/reenviar` | revoca token anterior, emite uno nuevo, envía correo | e2e |
| T1.6 | `PATCH /empresas/:id/activar` (manual) | solo Admin Principal (Operativo → 403); pasa a `ACTIVA`, guarda quién y cuándo, audita; activar dos veces → 409 | e2e |
| T1.7 | `GET /empresas/:id` (ficha) | datos de la empresa y estado de la invitación RRHH | e2e |
| T1.8 | Web: lista de empresas con badges de estado, KPIs reales (empresas, personas activas) y "Logro promedio: aún sin mediciones" | coincide con el mockup; ningún número inventado | RTL + navegador (desktop y móvil) |
| T1.9 | Web: modal "Agregar empresa", ficha lateral, botones Activar y Reenviar invitación | errores de validación visibles; la lista se actualiza sin recargar | RTL + navegador |
| T1.10 | Web: vista "Métricas" visible solo para Admin Principal | Operativo no ve la pestaña y la API le responde 403 | e2e + RTL |

## Slice 2 — Activación de cuentas y equipo ENACTIVA
**Demo:** el contacto RRHH abre el correo, acepta el aviso de privacidad, crea su contraseña y entra a su espacio (vacío). Karina invita a un Admin Operativo.

| # | Tarea | Criterio de aceptación |
|---|---|---|
| T2.1 | Migración `AceptacionAviso` | migración limpia |
| T2.2 | `POST /invitaciones/aceptar` {token, nombre, apellido, password, aceptaAviso} | token expirado o usado → 410; sin aceptar aviso → 400; éxito → usuario `ACTIVO` + aceptación registrada |
| T2.3 | Web: página de activación con aviso de privacidad (texto borrador marcado como tal hasta que ENACTIVA lo apruebe, SPEC Q3) | flujo completo desde el link del correo |
| T2.4 | `POST /admins` y `PATCH /admins/:id/desactivar` (solo Admin Principal) | Operativo → 403 |
| T2.5 | Web: pantalla "Equipo ENACTIVA" en Ajustes (solo Principal) | lista, invitar y desactivar admins |

---

# MVP 1 — El núcleo del producto

Desglose propuesto (2026-09-21). Cada slice sigue siendo end-to-end: base de datos, API y pantalla.

## Slice 3 — Los colaboradores de la empresa
**Demo:** RRHH carga a su gente y ellos activan su cuenta con el mismo flujo del Slice 2.

| # | Tarea | Criterio de aceptación |
|---|---|---|
| T3.1 | Migración: `Area` + `Usuario.areaId`, registradas en `MODELOS_ACOTADOS` | RRHH solo ve áreas de su empresa |
| T3.2 | API de áreas (crear, listar, renombrar) para RRHH | nombre único por empresa |
| T3.3 | API para invitar colaboradores (uno a uno) con rol Estudiante y/o Capacitador | reutiliza el flujo de invitación del Slice 2 |
| T3.4 | Carga masiva por CSV con vista previa y reporte de errores por fila | ninguna fila válida se pierde por un error en otra |
| T3.5 | Web: pantalla "Personas" de RRHH (lista, invitar, reenviar, estado) | RRHH de una empresa nunca ve gente de otra |

## Slice 4 — Qué quiere enseñar y aprender cada quien ✅
**Demo:** una persona completa su perfil corporativo y declara qué puede enseñar y qué quiere aprender.
**Sin cambios de fondo tras el acta**, salvo que el perfil se amplía con lo que pidió la clienta.

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| T4.1 | Migración: `Tema`, `PerfilInteres` y `PerfilCorporativo` + enums `Dimension`, `TipoInteres`, `NivelDominio` | temas únicos por empresa (nombre normalizado) | ✅ |
| T4.2 | API de temas: buscar antes de crear (Admin, RRHH y Capacitador) | no se crean duplicados tipo "Excel" / "excel avanzado" | ✅ |
| T4.3 | API de perfiles: declarar enseñar/aprender con dimensiones y nivel | una persona no puede declarar dos veces el mismo tema y tipo | ✅ |
| T4.4 | Perfil corporativo: habilidades, conocimientos, actitudes e intereses generales **[C, acta]** | se recogen datos corporativos, no personales (minimización) | ✅ |
| T4.5 | Web: "Mi perfil" con todas las secciones | — | ✅ |

Tres decisiones que solo aparecieron al construirlo:

- **La dimensión es de la declaración, no del tema.** Si "Excel avanzado" fuera *contenido* para siempre, el criterio "dimensiones coincidentes" del score (SPEC §3.6) no tendría nada que comparar: todos los pares del mismo tema coincidirían. Puesta en la declaración, una persona puede ofrecerlo como habilidad y otra buscarlo como actitud.
- **El equipo de ENACTIVA no tiene perfil corporativo**, porque no pertenece a ninguna empresa. Para crear un tema tiene que decir en cuál; el resto lo toma de su sesión y nunca del cuerpo de la petición (ADR-0007).
- **Las habilidades, conocimientos y actitudes que pidió la clienta no son campos nuevos**: son las declaraciones agrupadas por dimensión. Lo único en texto libre son los intereses generales, con un aviso en pantalla de que no se escriban datos personales.

## Métricas de intereses ✅ — compromiso del acta, no es un slice
**Demo:** RRHH ve qué quiere aprender su gente y qué nadie puede enseñar; el Admin Principal ve lo mismo empresa por empresa.
En la reunión del 2026-09-29 quedó dicho que las métricas de abajo del panel se encenderían cuando la gente registrara sus intereses. Con el Slice 4 ya hay datos.

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| MI.1 | `GET /metricas/intereses` para RRHH, acotado a su empresa | una empresa nunca ve números de otra | ✅ |
| MI.2 | `GET /metricas/globales` para el Admin Principal, empresa por empresa | RRHH recibe 403 | ✅ |
| MI.3 | Tarjeta "Qué quiere aprender tu gente" en Personas y tabla en Métricas globales | sin cifras de ejemplo cuando no hay datos | ✅ |

La métrica que importa son las **brechas**: temas que alguien quiere aprender y nadie de la empresa declaró que puede enseñar. Es lo que contesta dónde hay que traer formación de afuera, que es la pregunta de negocio de la clienta. Todo lo que sale de estos endpoints son agregados: nunca quién declaró qué.

## Slice 5 — Talleres convocados ✅
**Demo:** un facilitador publica la ficha de un taller con su fecha, su cupo y su lugar, y declara cuándo está disponible.
**Reescrito el 2026-09-29** (ADR-0008): ya no hay contenidos que subir.
**Desbloqueado el 2026-10-13** (ADR-0010): el taller es una actividad única, sin etapas. `Taller` no lleva estado de etapa; lo que decide si se puede entrar es la fecha y el cupo.

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| T5.1 | Migración: `Taller` (nombre, fecha, horario, cupo, objetivo, resultados esperados, ubicación) e `Inscripcion` | la ficha exige los campos que pidió la clienta | ✅ |
| T5.2 | Migración: `Disponibilidad` del facilitador | franjas horarias por persona | ✅ |
| T5.3 | API de talleres: publicar, listar los propios, editar mientras no haya empezado | el cupo no baja de las inscripciones ya hechas | ✅ |
| T5.4 | API de inscripción: respeta el cupo | al llenarse, el taller deja de aceptar gente | ✅ |
| T5.5 | Web: "Mis talleres" del facilitador y el formulario de la ficha | — | ✅ |
| ~~T5.x~~ | ~~Subida y descarga de archivos de contenido (ADR-0006)~~ | ⛔ **Eliminada**: la plataforma no aloja clases | — |

Lo que apareció al construirlo:

- **Primera llamada entre servicios del producto.** learning-service no conoce los temas: se los pregunta a identity por `/interno/temas?ids=`, con el token de quien pide. Así un tema de otra empresa no existe para él, sin que learning tenga que saber de empresas.
- **El cupo se decide en una transacción serializable.** Contar y crear son dos pasos; con dos personas entrando al último lugar al mismo tiempo, ambas verían cupo libre. Dentro de la transacción los filtros por empresa van escritos a mano, para que el aislamiento no dependa de la extensión de Prisma.
- **Falta el nombre de quien dicta.** La tarjeta muestra el tema, la fecha y el lugar, pero no quién enseña: eso es un dato personal que cruza servicios y se agrega en el Slice 6, donde la tarjeta del swipe lo necesita de verdad.

## Slice 6 — Matching tipo swipe ✅
**Demo:** una persona abre Descubrir, ve el taller que más le calza y al dar like queda inscrita.
Es **el corazón del producto** según el acta: "Activa facilitará matches corporativos entre colaboradores".

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| T6.1 | Migración: `Match` (estudiante, facilitador, taller, tema, score, decisión) | una persona no repite tarjeta ya decidida | ✅ |
| T6.2 | Score de afinidad con dimensiones, nivel, área y valoración, con pesos en constantes | función pura con 16 tests propios | ✅ |
| T6.3 | API del mazo: solo talleres de su empresa, futuros y con cupo | nunca aparecen talleres de otra empresa ni uno propio | ✅ |
| T6.4 | API de decisión: like inscribe de inmediato, descarte no vuelve a aparecer | el cupo lo sigue decidiendo learning | ✅ |
| T6.5 | Web: una tarjeta a la vez, con ♥ y ✕, filtro por tema y estado vacío | — | ✅ |
| T6.6 | Paso de migración de `matching-service` en `ci.yml` | la CI migra las tres bases, cada una en su paso | ✅ |

Lo que apareció al construirlo:

- **El mazo no es una consulta SQL.** Los talleres viven en `learning_db` y los perfiles en `identity_db`: matching pide las dos piezas con el token de quien mira y las junta. Es la primera pantalla del producto que necesita tres servicios para existir.
- **El filtro de qué está abierto vive en learning**, no en matching: las reglas de la fecha y del cupo son del servicio dueño del taller. matching ordena lo que recibe.
- **El like no reimplementa la inscripción**: llama al mismo endpoint que usa la pantalla de Talleres, con el token de la persona. Si el cupo se llenó entremedio, lo dice y no guarda la decisión, para que la tarjeta pueda volver si alguien cancela.
- **"Misma área suma" quedó como decisión del equipo.** Preguntada, la clienta respondió que las dos opciones le parecían bien; está marcado como `[E]` en la SPEC y son dos constantes.

## Slice 7 — Agenda y recordatorios ✅
**Demo:** el facilitador y los inscritos ven el taller en su agenda y reciben el recordatorio por correo.
**Slice nuevo**, pedido en el acta del 2026-09-29.

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| T7.1 | Agenda de la persona: lo que enseña y lo que va a aprender, ordenado por fecha | muestra lugar y horario | ✅ |
| T7.2 | Recordatorio por correo al facilitador y a los inscritos, 24 h y 1 h antes | no se manda dos veces; las ventanas no se solapan | ✅ |
| T7.3 | Web: pantalla de agenda, con lo que viene y el historial | — | ✅ |

Lo que apareció al construirlo:

- **Es lo primero del sistema que ocurre sin que nadie lo pida.** Hasta ahora todo pasaba porque alguien hacía clic. El reloj vive en `learning-service` y se mantiene tonto a propósito —despierta, pregunta qué falta, se duerme—: toda la decisión está en el servicio, que sí se puede probar sin esperar una hora.
- **Un reloj no tiene token de usuario.** Las llamadas entre servicios reenviaban la sesión de quien pedía; a las 9 de la mañana no hay nadie conectado. El reloj usa el secreto compartido, igual que las rutas anteriores al login, para pedirle a identity los correos de los inscritos.
- **El recordatorio dejó de pedir el nombre del tema.** Lo pedía por una ruta que exige sesión y fallaba. El taller ya tiene nombre propio: menos acoplamiento en lo único que corre desatendido.
- **Se anota aunque no salga ningún correo.** Si no, el reloj revisaría el mismo taller cada cinco minutos hasta que ocurriera.
- El corte entre "lo que viene" y "lo que pasó" es el **término** del taller: a las 10:30 de uno que va de 10 a 12, nadie quiere buscarlo en el historial.

## Ley 21.719 — Exportar mis datos y eliminar mi cuenta ✅
**Demo:** una persona descarga un archivo con todo lo que la plataforma guarda sobre ella, escribe
`ELIMINAR MI CUENTA` y su cuenta desaparece de las tres bases sin llevarse los talleres de nadie.
Es el **criterio 7** de SPEC §10 y lo que más probablemente se pregunte en la defensa.

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| TL.1 | Contratos en `shared` y `/interno/datos-personales` (GET y DELETE) en identity, learning y matching | el usuario sale del token verificado, nunca de la URL | ✅ |
| TL.2 | identity: exporta cuenta, roles, perfil, declaraciones y avisos; **anonimiza** en vez de borrar la fila | queda sin nombre, correo ni contraseña, con `estado = ANONIMIZADO`; el token deja de servir al instante | ✅ |
| TL.3 | learning: exporta lo que dicta, a lo que va y su disponibilidad; borra inscripciones y disponibilidad | los talleres que dictó **quedan**, porque otras personas se inscribieron en ellos | ✅ |
| TL.4 | matching: exporta y borra sus decisiones del mazo | lo que otros decidieron sobre sus talleres no es suyo y se queda | ✅ |
| TL.5 | Gateway: `GET /datos/exportar` y `DELETE /datos/suprimir` | identity va **al final**; si un servicio no responde no se borra nada | ✅ |
| TL.6 | Web: «Descargar mis datos» y «Eliminar mi cuenta» en Mi perfil, con la frase escrita a mano | al eliminar, cierra la sesión y vuelve al login | ✅ |

Lo que apareció al construirlo:

- **Anonimizar no es borrar, y la diferencia la decide de quién son los datos.** El id de la persona
  se queda porque de él cuelgan cosas de otros: el taller al que fueron diez personas, el área que
  creó, el registro de auditoría. Borrar la fila se llevaría datos ajenos por delante.
- **El orden de las llamadas es parte del requisito.** Apenas identity anonimiza la cuenta la sesión
  muere, así que va al final; si fuera primero, learning y matching responderían 401 y la persona
  quedaría a medio borrar. Que los tres contesten es la prueba de que el orden es el correcto.
- **El token seguía sirviendo 30 segundos** después de borrar la cuenta, lo que dura el caché de
  sesión (ADR-0007, D2). identity ahora lo invalida al suprimir. En los otros dos el caché vence
  solo, y para cuando lo haga ya no les queda nada de esa persona que mostrar.
- **El gateway no leía el mensaje de los servicios.** Nest responde `message` y el proxy del
  gateway `mensaje`; sin leer los dos, una cuenta de ENACTIVA que intentaba borrarse veía
  "identity-service respondió 403" en vez de la explicación.
- **El aviso de privacidad describía un producto que ya no existe** (mediciones, resultados
  individuales, "puedes pedir" por correo). Se reescribió el borrador y subió a `2026-10-borrador`.
  **Sigue siendo borrador y Karina tiene que aprobarlo** (Q3).

## Slice 8 — Valoración del encuentro y gamificación ✅
**Demo:** al terminar un taller, quien asistió lo valora con estrellas, deja su referencia y el facilitador recibe su token; después se le pregunta si el match funcionó. RRHH ve el agregado y puede ocultar una referencia.
**Slice nuevo**, pedido por la clienta por WhatsApp el 2026-09-29 (ADR-0009). Es el segundo eje del producto: "gamificación corporativa".

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| T8.1 | Migración: `ValoracionTaller` (estrellas por dimensión), `Referencia` y `Token` | se valora una sola vez por taller. Las 4 dimensiones van como **filas**, no como columnas. ~~La asistencia iba acá~~ → se movió a la lista de quien dicta (R29.4) | ✅ |
| T8.2 | Migración: puntuación del match (¿se reunieron?, ¿a la hora?, ¿como esperaban?, ¿repetirían?) | la contestan **ambas partes** tras la primera reunión; con una sola respuesta el match ya queda puntuado | ✅ |
| T8.3 | API de valoración: estrellas y referencia | la referencia se firma con el nombre de quien la escribe | ✅ |
| T8.4 | API de moderación para RRHH: ocultar una referencia, con auditoría | no se borra, se oculta, y el motivo queda guardado | ✅ |
| T8.5 | Tokens del facilitador: recuento por taller, auditado y no editable a mano | ~~uno por taller con al menos una valoración~~ → **reemplazado el 2026-10-29** por la regla de asistencia (R29.5). El canje lo administra la empresa fuera de la plataforma (Q18) | ✅ |
| T8.6 | El promedio del facilitador alimenta el score de afinidad | matching lo pide por REST a learning; cuenta **desde la tercera valoración** | ✅ |
| T8.7 | Web: valorar desde la agenda, y tarjeta de reconocimiento con estrellas, referencias y tokens | como el ejemplo que mandó la clienta | ✅ |

Lo que apareció al construirlo:

- **Valorar el taller y puntuar el match son dos pasos, no uno.** Las estrellas dicen si el taller
  estuvo bueno; las cuatro preguntas, si el emparejamiento funcionó. Un match puede fallar —nunca
  se reunieron— con un taller impecable, y al revés. En pantalla son dos pantallas seguidas, y la
  segunda solo aparece si hay un match: quien se inscribió desde Talleres no hizo match con nadie.
- **Un 403 también filtra información.** Al puntuar el match de otra persona, el servicio
  respondía 403 "no eres parte" en vez de 404. Esa diferencia le decía a cualquiera de la empresa
  que esas dos personas habían hecho match en ese taller, y lo que cada quien decide en Descubrir
  es suyo. La condición de ser parte se movió a la consulta.
- **Las estrellas no cuentan hasta la tercera valoración.** Era el riesgo que dejó anotado el
  ADR-0009: con una sola opinión mala, alguien perdía un cuarto de su score en Descubrir para
  siempre. El mecanismo ya existía —un criterio en `null` reparte su peso— y solo hubo que
  decidir el umbral. La pantalla lo dice: "falta una valoración más para que tus estrellas
  influyan".
- **El token es uno por taller y lo garantiza la base.** Una clave única sobre `taller_id` hace
  que tres personas valorando a la vez no puedan crear tres tokens. Era la forma más simple de
  cumplir "nadie lo edita a mano" ahora que el recuento vale algo fuera de la plataforma.
- **Las referencias entraron en la Ley 21.719.** Al suprimir una cuenta se van las que escribió
  **y** las que hablan de ella. Sus estrellas se quedan, porque son un agregado sobre un taller
  que otras personas vivieron y ya no apuntan a nadie.
- **~~Pendiente para Karina~~ → contestado el 2026-10-29:** el recuento de tokens se veía dentro de
  toda la empresa, que era la lectura abierta que el equipo tomó de su *"visibles pero privados"*.
  Ella cerró la otra: *«los tokens tienen que ser privados»*. Cada quien ve el suyo y RRHH el de su
  empresa.

**Sigue sin publicarse hasta el aviso de privacidad (Q3)**: este slice guarda texto libre de una
persona sobre otra identificada. El borrador de `2026-10-borrador` ya lo menciona, pero la clienta
tiene que aprobarlo.

## ~~Slice 9 — Rúbrica y mediciones~~ · ⛔ ELIMINADO el 2026-10-13

La clienta lo sacó del alcance (ADR-0010): *"los modelos chocan cuando hay mucho de capacitación
tradicional. Por lo tanto, lo mejor es que sea sólo conectar y convocar"*. Las estrellas del Slice 8
ocupan su lugar, pero miden **si el encuentro sirvió**, no cuánto aprendió alguien.

Con él caen la rúbrica, los indicadores, el umbral, el logro, el delta, las mediciones en tres
momentos y los tests por nivel. Era la mitad del trabajo que quedaba por hacer.

## Correcciones de la reunión del 2026-10-29 ✅ — PR #35
**Demo:** la clienta vio el sistema funcionando y corrigió sobre la pantalla. Esto es lo que salió.
Acta y citas textuales en [`docs/reuniones/2026-10-29-reunion-karina.md`](../docs/reuniones/2026-10-29-reunion-karina.md).

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| R29.1 | Login «ENACTIVA Match» con la estructura de su boceto y la paleta aprobada | «Entro como» decide la pantalla de partida y solo se respeta si esa cuenta puede usarla | ✅ |
| R29.2 | **Recuperar contraseña**: enlace de 2 h, de un solo uso, que cierra las demás sesiones | pedirlo responde 204 exista o no la cuenta | ✅ |
| R29.3 | Los temas los crea **solo RRHH**; quien enseña ve a quién pedírselo | `temas:crear` sale de `CAPACITADOR` | ✅ |
| R29.4 | **Lista de asistencia** que pasa quien dicta, con nombre y correo de sus inscritos | solo quien dicta la ve; a cualquier otro 404 | ✅ |
| R29.5 | **Tokens nuevos**: 2 / 3 según inscritos, +1 si van todos, 1 por asistir | una fila por (taller, persona, motivo); cerrar la lista paga una sola vez | ✅ |
| R29.6 | **Recuento de tokens privado**: cada quien el suyo, RRHH el de su empresa | pedir el de otro responde 403 | ✅ |
| R29.7 | Los roles se llaman **«Quien enseña»** y **«Quien aprende»** en pantalla | el código mantiene los enums (Q11) | ✅ |
| R29.8 | Fuera el «logro promedio» de las cuatro pantallas que lo reservaban | ningún resto del modelo de evaluación en pantalla | ✅ |

Lo que apareció al construirlo:

- **La asistencia tuvo que salir del formulario de valoración.** Quien aprendía la declaraba de sí
  mismo —era el ✅ del ejemplo de la clienta— y ahora la pasa quien dicta. Dos respuestas distintas
  a «¿fuiste?» dejarían el recuento de tokens en disputa justo cuando empezó a valer algo fuera de
  la plataforma.
- **Los tokens pasaron de ser un número a ser filas.** La regla vieja era una por taller; la nueva
  depende de cuánta gente se inscribió y cuánta fue, así que se guarda **una fila por (taller,
  persona, motivo)**. Así el recuento siempre se puede explicar, y corregir un error es borrar una
  fila en vez de editar un número.
- **`/interno/personas` es la primera ruta que saca correos de identity con el token de una
  persona.** Existe porque quien enseña necesita reconocer a su gente para pasar lista. Va acotada
  por empresa y learning solo la llama con los inscritos de ese taller.
- **Un taller sin inscritos no paga tokens**, aunque «menos de 5» lo incluiría literalmente.
- **Prisma no pudo generar la migración.** Pedía confirmación interactiva por el cambio de clave
  única y había una fila que la bloqueaba. Se escribió a mano, con un `DROP TABLE "token"`
  explícito, y se verificó aplicando las cinco migraciones sobre una base vacía, que es como las
  corre la CI.

---

## Slice 10 — Solicitudes a RRHH ✅
**Demo:** quien enseña propone un taller que no está en el catálogo; RRHH lo ve en su bandeja, lo
aprueba y crea el taller. Y alguien que solo aprende pide pasar a enseñar, y RRHH le da el rol.
**Pedido por la clienta el 2026-10-29.** Reemplaza el texto «pídele a RRHH que lo agregue» que era
el único camino, y que la clienta dio por mal hecho. Reglas en SPEC §2.

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| T10.1 | Migración en `identity_db`: `Solicitud` con tipo, estado, motivo del rechazo y quién resolvió, en `MODELOS_ACOTADOS` | una empresa nunca ve solicitudes de otra; la tabla queda auditada | ✅ |
| T10.2 | API: crear una solicitud de **propuesta de taller o tema** | una solicitud es de **un** tipo; no se pueden pedir dos cosas en una | ✅ |
| T10.3 | API: crear una solicitud de **cambio de rol** a «quien enseña» | quien ya tiene el rol no puede pedirlo; una pendiente a la vez por persona | ✅ |
| T10.4 | API para RRHH: listar, **aprobar** y **rechazar con motivo o sin motivo** | rechazar no crea nada | ✅ |
| T10.5 | El cambio de rol aprobado otorga el rol | el rol nuevo corta la caché de sesión de esa persona | ✅ |
| T10.6 | Web: pedir desde el diálogo de «quiero aprender / puedo enseñar», que antes solo mostraba un aviso | la persona ve en qué quedó su solicitud y el motivo si la rechazaron | ✅ |
| T10.7 | Web: bandeja de solicitudes de RRHH | RRHH de una empresa nunca ve la bandeja de otra | ✅ |
| T10.8 | **Aprobar una propuesta crea el tema** y deja declarado a quien propuso **[C, 2026-11-10]** | el taller sigue creándolo RRHH a mano | ✅ |
| T10.9 | La propuesta pide **dimensiones y nivel**, igual que declarar un interés | sin ellos, aprobar tendría que inventarle un nivel a alguien | ✅ |
| T10.10 | **Pantalla «Temas»**: el catálogo de la empresa, con buscador y alta | antes el único lugar para crear un tema era el diálogo de «Mi perfil» | ✅ |

Lo que apareció al construirlo:

- **Aprobar ejecuta la decisión, no solo la anota.** La primera versión dejaba que aprobar solo
  cambiara el estado, leyendo al pie de la letra *«allí RRHH tiene que crear el taller, el tema en
  sí»*. Visto funcionando no servía: RRHH aprobaba y después tenía que **reescribir el tema a
  mano**, que es tomar la misma decisión dos veces. Corregido el 2026-11-10 **[C]**: aprobar crea
  el tema y deja declarado a quien propuso. **El taller lo sigue creando RRHH**, que era la parte
  que de verdad le importaba a la clienta.
- **Había un agujero anterior a este slice:** el único lugar de toda la aplicación donde se podía
  crear un tema era el diálogo de «Mi perfil», pensado para declarar lo de uno. RRHH tenía que
  entrar a su propio perfil y declarar que enseñaba algo para poder agregarlo al catálogo. De ahí
  sale la pantalla **«Temas»**.
- **La propuesta pide dimensiones y nivel desde el principio.** Sin ellos, aprobar no podía crear
  la declaración sin inventarle a alguien que su nivel es «intermedio». Es un par de campos más en
  un formulario que ya se estaba llenando, y evita pedirle a la persona que vuelva a entrar.
- **El cambio de rol otorga el rol** en la misma transacción, e invalida su caché de sesión para
  que el rol sirva al instante. **Es una decisión del equipo `[E]`** y conviene confirmarla.
- **«Una sola pendiente» la garantizan dos índices parciales**, no una comprobación previa: dos
  clics a la vez pasarían por el medio de un `findFirst`. Prisma no modela índices parciales, así
  que la migración va escrita a mano. Son dos reglas distintas: **una** solicitud de rol pendiente
  por persona, pero **varias** propuestas de taller siempre que sean de temas distintos —alguien
  puede tener dos ideas, y eso no es spam—.
- **Si el tema ya está en el catálogo no se crea la solicitud**: se responde 409 diciendo que puede
  publicar el taller directamente. Dejarla entrar llenaría la bandeja de RRHH de cosas que ya
  estaban resueltas.
- **Resolver una solicitud de otra empresa responde 404 y no 403**, por lo mismo de siempre: un 403
  confirmaría que existe, y con ella que alguien de otra empresa pidió algo.
- **Proponer no exige `talleres:publicar`.** Quien solo aprende también puede pedir un tema que
  echa de menos, y de todos modos el taller lo crea RRHH. Exigirlo lo dejaría en manos de quienes
  ya pueden publicar, que son los que menos lo necesitan. En pantalla cambia el texto: desde «puedo
  enseñar» *propone un taller*, desde «quiero aprender» *lo pide*.
- **Dos tests del Slice anterior tuvieron que cambiar**, porque esperaban el aviso «pídele a RRHH
  que lo agregue» que este slice reemplaza. Se actualizaron al comportamiento nuevo, no se
  desactivaron.

**Sigue a decidir:** si una propuesta aprobada deja algún rastro que enlace con el taller que RRHH
crea después. Hoy se cierra sola y RRHH crea el taller por su cuenta, que es lo que la clienta
describió.

## Slice 11 — Personalización por empresa ✅
**Demo:** RRHH sube el logo de su empresa, elige sus colores y su gente entra a un entorno con su
marca. El login, ENACTIVA y las demás empresas no cambian.
**Pedido por la clienta el 2026-10-29.** **Revierte** una decisión del equipo que estaba en «Fuera
de alcance»: ver [ADR-0011](../docs/decisions/0011-personalizacion-por-empresa.md) y SPEC §3.8.

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| T11.1 | Migración: la configuración visual de la empresa (logo y cuatro colores), nullable | sin configuración, la plantilla actual sigue siendo el valor por omisión | ✅ |
| T11.2 | API para RRHH: leer y guardar la configuración de **su** empresa | RRHH de A no toca la de B; el color se valida como hexadecimal | ✅ |
| T11.3 | Guardar el logo | va como data URI: no reabre el almacenamiento que el ADR-0008 eliminó | ✅ |
| T11.4 | Web: los colores entran como variables CSS al abrir la sesión | el login y las pantallas de ENACTIVA **no** se personalizan | ✅ |
| T11.5 | Web: formulario con vista previa y aviso de contraste que **no bloquea** | la clienta dijo que el contraste lo ven ellos | ✅ |
| T11.6 | Sacar los colores escritos a mano que quedaban en componentes | eran cinco; con una empresa personalizada se habrían notado | ✅ |

Lo que apareció al construirlo:

- **Los colores se filtraban entre empresas, y se vio en el navegador.** La caché de TanStack
  Query sobrevive al cambio de sesión: al entrar Planta Norte justo después de Comercial Lin,
  heredaba su paleta, y con `staleTime: Infinity` no se corregía nunca. Dos arreglos: la empresa
  va **en la clave de la caché**, y **cerrar sesión la vacía entera**. Lo segundo vale más allá de
  los colores: en un equipo compartido, la siguiente persona no tiene por qué ver ni un resto de
  la anterior.
- **Los dos tonos derivados se calculan** del color principal en vez de pedirlos, y hay un test
  que comprueba que lo que sale de `#00347A` se parece a los `#002a63` y `#e8eefa` que estaban
  escritos a mano. Si se fueran lejos, una empresa sin personalizar vería otra plataforma.
- **El contraste se avisa y no se bloquea**, como pidió la clienta, pero el color **sí** se valida
  como hexadecimal: de ahí sale una variable CSS, y un valor libre sería una inyección en la hoja
  de estilos. Hay un test que guarda una paleta completamente ilegible a propósito.
- **El logo no acepta SVG.** Aunque un `<img>` no ejecuta sus scripts, es un formato que admite
  código y no vale la pena discutirlo por un logo: PNG con transparencia hace lo mismo.
- **«Personalizada» exige los cuatro colores.** Media paleta aplicada sería una pantalla a medio
  pintar, peor que la plantilla entera.

## RRHH administra y no participa ✅ — no es un slice
**Demo:** RRHH entra y ve solo su entorno de administración. No tiene Descubrir, Mi perfil, Mi
agenda ni Talleres, y escribir la dirección a mano tampoco la deja entrar.
**Pedido por la clienta el 2026-11-11:** *«que el perfil de RRHH esté separado del perfil de quien
enseña y quien aprende […] que solo sea un administrador»*. Reglas en SPEC §2.

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| A.1 | `participaEnLaRed()` y `rolesCompatibles()` en `shared` | el rol RRHH es excluyente | ✅ |
| A.2 | `@SoloQuienParticipa()` en service-kit, aplicado en los tres servicios | perfil, mazo, inscripción, agenda y valoración responden 403 a RRHH | ✅ |
| A.3 | La solicitud de «quiero enseñar» se la niega a RRHH | aprobarla dejaría una cuenta que es las dos cosas | ✅ |
| A.4 | Web: las cuatro pestañas de participar desaparecen, y las rutas se bloquean | el menú y el servidor dicen lo mismo | ✅ |
| A.5 | Web: pantalla **«Mi cuenta»** para quien administra | puede descargar sus datos; **no** puede borrarse | ✅ |
| A.6 | El inicio de RRHH manda a administrar, no a completar un perfil que no tiene | ni el login ni InicioPage la mandan a Descubrir | ✅ |
| A.7 | Las métricas no cuentan a quien administra en el total de personas | «N de M con perfil» deja de tener un techo inalcanzable | ✅ |
| A.8 | **«Ver reconocimiento» en Personas** | era la puerta que faltaba para moderar referencias | ✅ |
| A.9 | **RRHH quita temas del catálogo** **[C, 2026-11-12]** | quitar **archiva**, no borra: nada se pierde en silencio | ✅ |

Lo que apareció al construirlo:

- **La moderación de referencias se quedaba sin puerta.** El botón «Ocultar» solo existía dentro
  de «Mi perfil», y al quitarle esa pantalla a RRHH la función construida en el Slice 8 pasaba a
  ser inalcanzable. Además ahí nunca tuvo sentido: RRHH habría estado moderando referencias sobre
  sí misma. Ahora se llega desde **Personas**, que es donde ya trabaja.
- **RRHH no puede borrar su cuenta.** Si la única persona de RRHH se elimina, su organización se
  queda sin quien la administre. Es el mismo motivo por el que el Admin Principal tampoco puede
  (SPEC §3.7). Descargar sus datos sí, que es un derecho de cualquiera.
- **Un permiso no habría servido.** `red:participar` habría que acordarse de quitárselo a RRHH;
  un decorador que pregunta por el rol no se puede olvidar.
- **Quitar un tema no puede ser un DELETE.** `PerfilInteres` tiene borrado en cascada, así que
  borrar un tema se habría llevado las declaraciones de toda la gente sobre él **sin decir nada**;
  y `learning_db` guarda `temaId` sin clave foránea, así que los talleres habrían quedado
  apuntando a un tema inexistente. Se archiva: sale del catálogo y lo que ya existe sigue
  funcionando. La pantalla lo dice en voz alta antes de confirmar, porque un botón «Quitar» hace
  pensar en borrar.
- **Volver a agregarlo lo recupera.** El nombre normalizado es único por empresa: sin eso, un
  tema archivado quedaba imposible de recuperar **y** de recrear.
- **Un test intermitente que apareció de paso.** `MisDatos` fallaba una de cada tantas corridas
  porque «Mi perfil» pide más cosas que antes y las que no estaban simuladas devolvían 404,
  provocando un re-render justo en el clic. Quedaron todas simuladas.
- **Ocho tests existentes cambiaron de expectativa**, porque el comportamiento cambió de verdad:
  donde antes se veía «tu cuenta es del equipo ENACTIVA», ahora no se entra. Ninguno se desactivó.

**Queda pendiente, y es anterior a esto:** la SPEC §3.2 dice que *RRHH crea y elimina talleres de
su empresa* **[C, 2026-10-29]** y eso no está construido. Hoy RRHH tampoco ve el catálogo de
talleres, porque la pantalla que existe es la de participar —con su botón «Inscribirme»—. Cuando
se construya, será una pantalla de administración aparte.

## Slice 12 — Términos y condiciones, y la re-aceptación ✅
**Demo:** alguien activa su cuenta y acepta dos documentos por separado. Cuando sube la versión de
uno, al entrar se le vuelve a pedir ese y no el otro.
**Pedido por la clienta el 2026-10-29** (*«botón para aceptar los términos y condiciones»*).
Borrador en [`docs/legal/terminos-y-condiciones-borrador.md`](../docs/legal/terminos-y-condiciones-borrador.md).

| # | Tarea | Criterio de aceptación | Estado |
|---|---|---|---|
| T12.1 | Dos documentos con su propia versión: el aviso y los T&C | se registra qué versión de **cada uno** aceptó cada persona, y cuándo | ✅ |
| T12.2 | **Dos casillas** en la activación, no una | una sola casilla haría imposible demostrar después qué aceptó quién | ✅ |
| T12.3 | **Re-aceptación al entrar** cuando la versión aceptada es más vieja que la vigente | no se puede seguir usando la plataforma sin aceptar; solo se pide el documento que cambió | ✅ |
| T12.4 | Al aviso le faltaba un párrafo sobre **las referencias y los tokens** | SPEC §3.5 exige declararlos antes de que alguien escriba la primera | ✅ |
| T12.5 | Poder volver a leer los dos documentos desde la propia cuenta | antes solo se veían una vez, al activar | ✅ |

Lo que apareció al construirlo:

- **La puerta legal bloquea, no avisa.** Un banner que se puede cerrar no es una aceptación. Lo
  único que queda disponible es **cerrar sesión**: nadie queda encerrado por no aceptar.
- **La versión la pone el servidor, nunca quien pide.** Si viniera en la petición, cualquiera
  podría declarar que aceptó una versión que no leyó, y el registro dejaría de probar nada.
- **El historial no se reescribe.** Al aceptar una versión nueva se agrega una fila; la anterior
  se queda, porque qué aceptó alguien en su momento es un hecho.
- **Subir la versión del aviso fue la primera prueba real del mecanismo.** El párrafo que le
  faltaba —referencias y tokens— obligó a pasar de `2026-10` a `2026-11`, y con eso todo el
  mundo tiene que volver a aceptarlo. Era justo lo que no pasaba antes.
- **La demo siembra las aceptaciones.** Sus cuentas se crean sin pasar por la invitación, así que
  sin eso la demo empezaba con un muro legal para todos.
- **Seis tests existentes cambiaron de expectativa**: el registro pasó de una fila a dos, y la
  activación de una casilla a dos.

**Bloqueado por Q3 para publicar, no para construir:** el mecanismo está armado con los
borradores; lo que no se puede es publicarlo sin el texto aprobado y revisado por alguien con
formación legal. Los dos textos lo dicen en su primera línea.

## Slice 13 — El dashboard del Admin Principal ✅
**Demo:** Karina entra a su panel y ve, empresa por empresa, cómo están funcionando los matches y
qué valoración reciben los talleres.
**Reescribe el criterio 5 de SPEC §10** con lo que la clienta dijo el 2026-11-10: *«todo el
dashboard se ve dentro de el admin de Karina, nada de exportar todavía»*.

| # | Tarea | Criterio de aceptación |
|---|---|---|
| T13.1 | Agregado de las puntuaciones del match en matching-service | ✅ `GET /matching/metricas/matches/globales`, solo agregados |
| T13.2 | Agregado de las valoraciones por empresa en learning-service | ✅ `GET /learning/metricas/valoraciones/globales`, promedio por empresa |
| T13.3 | El panel global del Admin Principal los compone, empresa por empresa | ✅ RRHH recibe 403; el cruce con los nombres lo hace la pantalla |
| T13.4 | Web: las dos secciones nuevas en Métricas | ✅ sin cifras de ejemplo cuando no hay datos |
| ~~T13.5~~ | ~~Exportar a PDF y Excel~~ | ⛔ **Fuera de alcance por ahora** (2026-11-10). El «todavía» es de la clienta |

## Endurecer la sesión («mantener sesión iniciada») — no es un slice ✅
**Pedido en el boceto del login; la clienta pidió** *«lo más seguro que se pueda de momento»*
(2026-11-10). Reglas en SPEC §3.9.

| # | Tarea | Criterio de aceptación |
|---|---|---|
| S.1 | La cookie de refresh se emite **sin vencimiento** salvo que se marque la casilla | ✅ sin marcar, es cookie de sesión y muere con el navegador |
| S.2 | La casilla **no alarga** nada: marcada, dura los 7 días que ya dura el refresh | ✅ `REFRESH_TTL_DIAS` sin tocar; un test compara los dos vencimientos |
| S.3 | Web: la casilla en el login, desmarcada por omisión | ✅ el valor por omisión es el seguro |

**Lo que esto cambió:** hasta el 2026-11-16 no existía la casilla y la cookie se emitía **siempre**
con vencimiento a 7 días, así que la sesión sobrevivía al cierre del navegador para todo el mundo.
Era la opción menos segura y era la que estaba: esto la **endureció**, no agregó una comodidad.
La elección viaja con la rotación del refresh y **la pone el servidor**, nunca quien pide.

---

## Pendientes antes de publicar (no bloquean el desarrollo local)
- SPEC Q1: dominio de ENACTIVA y acceso a su DNS para correo real y subdominios `app.` / `api.`.
- SPEC Q3: el **texto real** del aviso de privacidad y de los T&C. Es el que de verdad bloquea: el
  Slice 8 ya guarda texto libre de una persona sobre otra identificada. Los dos borradores están
  escritos y necesitan **revisión legal** y la aprobación de ENACTIVA.
- SPEC Q13: cómo se enlaza con la web de ENACTIVA; la clienta mencionó **HostNet**.
- SPEC Q20: si en un taller de varias sesiones **se pasa lista por sesión**. La parte de los tokens
  ya está contestada y el multi-sesión sigue diferido.
- Confirmar con Karina que **RRHH conserva** sus métricas de intereses: ella dijo que el dashboard
  va en su admin, y conviene no leer eso como que RRHH pierde el suyo.
- Confirmar con Karina que **RRHH no crea talleres**: el 2026-10-29 pidió que sí, y el 2026-11-11
  separó a RRHH de quien enseña, con lo que no puede quedar como facilitador de ninguno. Se
  resolvió por lo segundo **[E, 2026-11-17]** y la ficha la publica quien dicta.
- **Un correo de contacto para el login.** El `contacto@enactiva.cl` que había lo inventó el
  equipo y se sacó el 2026-11-17; el dominio depende de la Q1.
