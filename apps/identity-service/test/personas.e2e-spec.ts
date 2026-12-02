import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerStorage } from '@nestjs/throttler';
import type { AreaResumen, PersonaResumen } from '@enactiva/shared';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { hashPassword } from '../src/common/password.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { esperarCorreos, vaciarBandeja } from './mailpit.js';
import { ALMACEN_SIN_LIMITE, tokenDe } from './utilidades.js';

const EMAIL_ADMIN = process.env.SEED_ADMIN_EMAIL!.trim().toLowerCase();
const PASSWORD_PRUEBA = 'clave-de-prueba-larga';
const EMAIL_RRHH_A = 'rrhh.personas.a@plataforma.local';
const EMAIL_RRHH_B = 'rrhh.personas.b@plataforma.local';
const EMAIL_NUEVA_PERSONA = 'colaborador.nuevo@plataforma.local';

describe('Personas y áreas de una empresa (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let tokenRrhhA: string;
  let tokenRrhhB: string;
  let tokenAdmin: string;
  let empresaAId: string;
  let empresaBId: string;
  let areaOperacionesId: string;
  let areaDeOtraEmpresaId: string;

  const limpiar = async () => {
    const empresas = await prisma.empresa.findMany({
      where: { nombre: { contains: '(personas e2e)' } },
      select: { id: true },
    });
    const ids = empresas.map((e) => e.id);
    await prisma.usuario.deleteMany({ where: { empresaId: { in: ids } } });
    await prisma.empresa.deleteMany({ where: { id: { in: ids } } });
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(ThrottlerStorage)
      .useValue(ALMACEN_SIN_LIMITE)
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
    await limpiar();

    const admin = await prisma.usuario.findUniqueOrThrow({ where: { email: EMAIL_ADMIN } });
    const passwordHash = await hashPassword(PASSWORD_PRUEBA);

    const empresaA = await prisma.empresa.create({
      data: { nombre: 'Planta Norte (personas e2e)', rubro: 'Minería', creadaPorId: admin.id },
    });
    const empresaB = await prisma.empresa.create({
      data: { nombre: 'Grupo Andesco (personas e2e)', rubro: 'Retail', creadaPorId: admin.id },
    });
    empresaAId = empresaA.id;
    empresaBId = empresaB.id;

    await prisma.usuario.create({
      data: {
        email: EMAIL_RRHH_A,
        passwordHash,
        estado: 'ACTIVO',
        empresaId: empresaAId,
        roles: { create: { rol: 'RRHH' } },
      },
    });
    await prisma.usuario.create({
      data: {
        email: EMAIL_RRHH_B,
        passwordHash,
        estado: 'ACTIVO',
        empresaId: empresaBId,
        roles: { create: { rol: 'RRHH' } },
      },
    });

    const areaDeB = await prisma.area.create({
      data: { empresaId: empresaBId, nombre: 'Finanzas', nombreNormalizado: 'finanzas' },
    });
    areaDeOtraEmpresaId = areaDeB.id;

    tokenRrhhA = await tokenDe(app, EMAIL_RRHH_A);
    tokenRrhhB = await tokenDe(app, EMAIL_RRHH_B);
    tokenAdmin = await tokenDe(app, EMAIL_ADMIN);
    await vaciarBandeja();
  });

  afterAll(async () => {
    await limpiar();
    await app.close();
  });

  it('RRHH crea un área de su empresa', async () => {
    const res = await request(app.getHttpServer())
      .post('/areas')
      .set('Authorization', `Bearer ${tokenRrhhA}`)
      .send({ nombre: 'Operaciones' })
      .expect(201);

    expect(res.body).toMatchObject({ nombre: 'Operaciones', personas: 0 });
    areaOperacionesId = res.body.id;
  });

  it('no deja crear dos áreas con el mismo nombre, aunque cambien tildes o mayúsculas', async () => {
    await request(app.getHttpServer())
      .post('/areas')
      .set('Authorization', `Bearer ${tokenRrhhA}`)
      .send({ nombre: '  operaciónes ' })
      .expect(409);
  });

  it('cada empresa ve solo sus áreas', async () => {
    const deA = await request(app.getHttpServer())
      .get('/areas')
      .set('Authorization', `Bearer ${tokenRrhhA}`)
      .expect(200);
    const deB = await request(app.getHttpServer())
      .get('/areas')
      .set('Authorization', `Bearer ${tokenRrhhB}`)
      .expect(200);

    expect((deA.body as AreaResumen[]).map((a) => a.nombre)).toEqual(['Operaciones']);
    expect((deB.body as AreaResumen[]).map((a) => a.nombre)).toEqual(['Finanzas']);
  });

  it('invita a una persona con su área y sus roles, y le manda el correo', async () => {
    const res = await request(app.getHttpServer())
      .post('/personas')
      .set('Authorization', `Bearer ${tokenRrhhA}`)
      .send({
        email: EMAIL_NUEVA_PERSONA.toUpperCase(),
        roles: ['ESTUDIANTE', 'CAPACITADOR'],
        areaId: areaOperacionesId,
        cargo: 'Analista de Procesos',
      })
      .expect(201);

    const persona = res.body as PersonaResumen;
    expect(persona).toMatchObject({
      email: EMAIL_NUEVA_PERSONA,
      estado: 'INVITADO',
      areaNombre: 'Operaciones',
      cargo: 'Analista de Procesos',
    });
    expect(persona.roles.sort()).toEqual(['CAPACITADOR', 'ESTUDIANTE']);
    expect(await esperarCorreos(EMAIL_NUEVA_PERSONA)).toHaveLength(1);
  });

  it('no permite asignar un área de otra empresa', async () => {
    const res = await request(app.getHttpServer())
      .post('/personas')
      .set('Authorization', `Bearer ${tokenRrhhA}`)
      .send({
        email: 'otro.colaborador@plataforma.local',
        roles: ['ESTUDIANTE'],
        areaId: areaDeOtraEmpresaId,
      })
      .expect(400);

    expect(res.body.message).toMatch(/no existe en tu empresa/i);
  });

  it('rechaza roles que RRHH no puede asignar, como el de administrador', async () => {
    await request(app.getHttpServer())
      .post('/personas')
      .set('Authorization', `Bearer ${tokenRrhhA}`)
      .send({ email: 'intruso@plataforma.local', roles: ['ADMIN_ENACTIVA'] })
      .expect(400);
  });

  it('la lista de personas queda acotada a la propia empresa', async () => {
    const deA = await request(app.getHttpServer())
      .get('/personas')
      .set('Authorization', `Bearer ${tokenRrhhA}`)
      .expect(200);

    const emails = (deA.body as PersonaResumen[]).map((p) => p.email);
    expect(emails).toContain(EMAIL_RRHH_A);
    expect(emails).toContain(EMAIL_NUEVA_PERSONA);
    expect(emails).not.toContain(EMAIL_RRHH_B);
    expect(emails).not.toContain(EMAIL_ADMIN);
  });

  it('reenviar la invitación emite un token nuevo y revoca el anterior', async () => {
    const persona = await prisma.usuario.findUniqueOrThrow({
      where: { email: EMAIL_NUEVA_PERSONA },
    });

    await request(app.getHttpServer())
      .post(`/personas/${persona.id}/invitacion/reenviar`)
      .set('Authorization', `Bearer ${tokenRrhhA}`)
      .expect(201);

    const tokens = await prisma.tokenAcceso.findMany({
      where: { usuarioId: persona.id, tipo: 'INVITACION' },
      orderBy: { createdAt: 'asc' },
    });
    expect(tokens).toHaveLength(2);
    expect(tokens[0]!.revocadoAt).not.toBeNull();
    expect(tokens[1]!.revocadoAt).toBeNull();
    expect(await esperarCorreos(EMAIL_NUEVA_PERSONA, 2)).toHaveLength(2);
  });

  it('RRHH de otra empresa no puede tocar a esa persona', async () => {
    const persona = await prisma.usuario.findUniqueOrThrow({
      where: { email: EMAIL_NUEVA_PERSONA },
    });

    await request(app.getHttpServer())
      .post(`/personas/${persona.id}/invitacion/reenviar`)
      .set('Authorization', `Bearer ${tokenRrhhB}`)
      .expect(404);
  });

  describe('quitar y devolver el acceso', () => {
    const EMAIL_PARTICIPA = 'participa.acceso@plataforma.local';

    /** Alguien que participa de los talleres y tiene una sesión abierta. */
    const crearParticipante = async () => {
      await prisma.usuario.deleteMany({ where: { email: EMAIL_PARTICIPA } });
      const persona = await prisma.usuario.create({
        data: {
          email: EMAIL_PARTICIPA,
          passwordHash: await hashPassword(PASSWORD_PRUEBA),
          estado: 'ACTIVO',
          empresaId: empresaAId,
          roles: { create: { rol: 'ESTUDIANTE' } },
        },
      });
      await prisma.tokenAcceso.create({
        data: {
          usuarioId: persona.id,
          tipo: 'REFRESH',
          tokenHash: `hash-de-prueba-${persona.id}`,
          expiraAt: new Date(Date.now() + 86_400_000),
        },
      });
      return persona;
    };

    const cambiar = (id: string, accion: 'activar' | 'desactivar', token: string) =>
      request(app.getHttpServer())
        .post(`/personas/${id}/${accion}`)
        .set('Authorization', `Bearer ${token}`);

    it('RRHH le quita el acceso y le corta las sesiones abiertas', async () => {
      const persona = await crearParticipante();

      const { body } = await cambiar(persona.id, 'desactivar', tokenRrhhA).expect(200);
      expect((body as PersonaResumen).estado).toBe('SUSPENDIDO');

      // Sin esto seguiría entrando con el refresh que ya tenía, que dura días.
      const vivos = await prisma.tokenAcceso.count({
        where: { usuarioId: persona.id, tipo: 'REFRESH', revocadoAt: null },
      });
      expect(vivos).toBe(0);
    });

    it('no borra nada: la cuenta sigue, con su nombre y su correo', async () => {
      const persona = await crearParticipante();
      await cambiar(persona.id, 'desactivar', tokenRrhhA).expect(200);

      const guardada = await prisma.usuario.findUniqueOrThrow({ where: { id: persona.id } });
      expect(guardada.email).toBe(EMAIL_PARTICIPA);
      expect(guardada.anonimizadoAt).toBeNull();
    });

    it('y se lo devuelve', async () => {
      const persona = await crearParticipante();
      await cambiar(persona.id, 'desactivar', tokenRrhhA).expect(200);

      const { body } = await cambiar(persona.id, 'activar', tokenRrhhA).expect(200);
      expect((body as PersonaResumen).estado).toBe('ACTIVO');
    });

    it('queda auditado, y guarda el nombre del campo y no el estado', async () => {
      const persona = await crearParticipante();
      await cambiar(persona.id, 'desactivar', tokenRrhhA).expect(200);

      const registro = await prisma.registroAuditoria.findFirstOrThrow({
        where: { entidad: 'Usuario', entidadId: persona.id, accion: 'ACTUALIZAR' },
        orderBy: { id: 'desc' },
      });
      expect(registro.camposModificados).toEqual(['estado']);
    });

    it('no se repite la acción: desactivar dos veces no sirve de nada', async () => {
      const persona = await crearParticipante();
      await cambiar(persona.id, 'desactivar', tokenRrhhA).expect(200);
      await cambiar(persona.id, 'desactivar', tokenRrhhA).expect(409);
      await cambiar(persona.id, 'activar', tokenRrhhA).expect(200);
      await cambiar(persona.id, 'activar', tokenRrhhA).expect(409);
    });

    it('una invitación sin aceptar no se desactiva: se reenvía o se deja vencer', async () => {
      const invitada = await prisma.usuario.findUniqueOrThrow({
        where: { email: EMAIL_NUEVA_PERSONA },
      });

      await cambiar(invitada.id, 'desactivar', tokenRrhhA).expect(409);
    });

    it('RRHH no se desactiva a sí misma ni a otra cuenta que administra', async () => {
      // Dejar que un administrador apague a otro convierte una discusión interna en una empresa
      // sin nadie que pueda administrarla.
      const rrhh = await prisma.usuario.findUniqueOrThrow({ where: { email: EMAIL_RRHH_A } });

      await cambiar(rrhh.id, 'desactivar', tokenRrhhA).expect(409);
    });

    it('RRHH de otra empresa no la alcanza', async () => {
      const persona = await crearParticipante();

      // 404 y no 403: un 403 confirmaría que esa persona existe en otra organización.
      await cambiar(persona.id, 'desactivar', tokenRrhhB).expect(404);
    });

    it('quien no gestiona personas no puede, y sin token tampoco', async () => {
      const persona = await crearParticipante();

      await cambiar(persona.id, 'desactivar', tokenAdmin).expect(403);
      await request(app.getHttpServer()).post(`/personas/${persona.id}/desactivar`).expect(401);
    });
  });

  it('el equipo de ENACTIVA no administra la gente de las empresas', async () => {
    await request(app.getHttpServer())
      .get('/personas')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .expect(403);

    await request(app.getHttpServer())
      .get('/areas')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .expect(403);
  });
});
