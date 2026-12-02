import type { AreaResumen, MetricasIntereses, PersonaResumen } from '@enactiva/shared';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import { ADMIN_PRINCIPAL, renderizar, RRHH_PLANTA, simularSesionIniciada } from '@/test/utilidades';

afterEach(() => {
  vi.unstubAllGlobals();
});

const ID_AREA = '33333333-3333-7333-8333-333333333333';
const AREAS: AreaResumen[] = [{ id: ID_AREA, nombre: 'Operaciones', personas: 2 }];

const MARCELA: PersonaResumen = {
  id: 'p-1',
  email: 'marcela@planta-norte.cl',
  nombre: 'Marcela',
  apellido: 'Ruiz',
  cargo: 'Jefa de RRHH',
  areaId: null,
  areaNombre: null,
  roles: ['RRHH'],
  estado: 'ACTIVO',
  invitacionExpiraAt: null,
};

const INVITADO: PersonaResumen = {
  id: 'p-2',
  email: 'luis.soto@planta-norte.cl',
  nombre: null,
  apellido: null,
  cargo: 'Supervisor',
  areaId: ID_AREA,
  areaNombre: 'Operaciones',
  roles: ['ESTUDIANTE', 'CAPACITADOR'],
  estado: 'INVITADO',
  invitacionExpiraAt: '2026-09-28T12:00:00.000Z',
};

/** Alguien que participa de los talleres: es a quien RRHH puede quitarle el acceso. */
const ANA: PersonaResumen = {
  id: 'p-3',
  email: 'ana.vera@planta-norte.cl',
  nombre: 'Ana',
  apellido: 'Vera',
  cargo: 'Analista',
  areaId: ID_AREA,
  areaNombre: 'Operaciones',
  roles: ['ESTUDIANTE'],
  estado: 'ACTIVO',
  invitacionExpiraAt: null,
};

const rutasBase = {
  'GET /identity/personas': { status: 200, cuerpo: [MARCELA, INVITADO] },
  'GET /identity/areas': { status: 200, cuerpo: AREAS },
};

/** La tarjeta de una persona en la lista, para no afirmar sobre la pantalla entera. */
async function pantallaDe(nombre: string): Promise<HTMLElement> {
  const texto = await screen.findByText(nombre);
  return texto.closest('li')!;
}

describe('Pantalla de Personas (RRHH)', () => {
  it('muestra a la gente de la empresa con su área, roles y estado', async () => {
    simularSesionIniciada(RRHH_PLANTA, rutasBase);
    renderizar(<App />, { ruta: '/personas' });

    expect(await screen.findByText('Marcela Ruiz')).toBeInTheDocument();
    expect(screen.getByText('luis.soto@planta-norte.cl')).toBeInTheDocument();
    expect(screen.getByText(/Operaciones · Supervisor/)).toBeInTheDocument();
    expect(screen.getByText('Invitada')).toBeInTheDocument();
    expect(
      within(screen.getByRole('group', { name: 'Invitaciones pendientes' })).getByText('1'),
    ).toBeInTheDocument();
  });

  it('invita a una persona nueva con su rol y su área', async () => {
    const api = simularSesionIniciada(RRHH_PLANTA, {
      ...rutasBase,
      'POST /identity/personas': { status: 201, cuerpo: INVITADO },
    });
    const usuario = userEvent.setup();
    renderizar(<App />, { ruta: '/personas' });

    await usuario.click(await screen.findByRole('button', { name: '+ Invitar persona' }));
    await usuario.type(screen.getByLabelText('Email'), 'luis.soto@planta-norte.cl');
    await usuario.click(screen.getByRole('checkbox', { name: 'Quien enseña' }));
    await usuario.selectOptions(screen.getByLabelText('Área'), ID_AREA);
    await usuario.click(screen.getByRole('button', { name: 'Enviar invitación' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Invitación enviada a');
    expect(api.veces('POST /identity/personas')).toBe(1);
  });

  it('al subir un CSV muestra qué filas entran y cuáles fallan antes de confirmar', async () => {
    const api = simularSesionIniciada(RRHH_PLANTA, {
      ...rutasBase,
      'POST /identity/personas/importar/vista-previa': {
        status: 200,
        cuerpo: {
          validas: 1,
          conError: 1,
          filas: [
            {
              fila: 2,
              email: 'ana@planta.cl',
              roles: ['ESTUDIANTE'],
              area: 'Calidad',
              areaNueva: true,
              cargo: null,
              error: null,
            },
            {
              fila: 3,
              email: 'roto',
              roles: ['ESTUDIANTE'],
              area: null,
              areaNueva: false,
              cargo: null,
              error: 'Email inválido',
            },
          ],
        },
      },
      'POST /identity/personas/importar': {
        status: 201,
        cuerpo: { validas: 1, conError: 1, filas: [], invitadas: 1, areasCreadas: ['Calidad'] },
      },
    });
    const usuario = userEvent.setup();
    renderizar(<App />, { ruta: '/personas' });

    await usuario.click(await screen.findByRole('button', { name: 'Importar CSV' }));
    const archivo = new File(
      ['email,roles\nana@planta.cl,ESTUDIANTE\nroto,ESTUDIANTE'],
      'gente.csv',
      {
        type: 'text/csv',
      },
    );
    await usuario.upload(screen.getByLabelText('Archivo CSV'), archivo);

    // La vista previa no escribe nada todavía.
    expect(await screen.findByText('Email inválido')).toBeInTheDocument();
    expect(screen.getByText('Se invitará')).toBeInTheDocument();
    expect(screen.getByText(/\(nueva\)/)).toBeInTheDocument();
    expect(api.veces('POST /identity/personas/importar')).toBe(0);

    await usuario.click(screen.getByRole('button', { name: 'Invitar a 1 personas' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Se invitó a 1 personas');
    });
    expect(screen.getByRole('status')).toHaveTextContent('Se crearon las áreas: Calidad');
  });

  it('muestra qué quiere aprender la gente y qué nadie puede enseñar', async () => {
    const metricas: MetricasIntereses = {
      personasActivas: 12,
      personasConPerfil: 7,
      temas: 4,
      declaraciones: 15,
      brechas: [{ temaId: 't-1', nombre: 'Inglés técnico', puedenEnsenar: 0, quierenAprender: 5 }],
      masOfrecidos: [
        { temaId: 't-2', nombre: 'Excel avanzado', puedenEnsenar: 3, quierenAprender: 1 },
      ],
      masBuscados: [
        { temaId: 't-1', nombre: 'Inglés técnico', puedenEnsenar: 0, quierenAprender: 5 },
      ],
    };
    simularSesionIniciada(RRHH_PLANTA, {
      ...rutasBase,
      'GET /identity/metricas/intereses': { status: 200, cuerpo: metricas },
    });
    renderizar(<App />, { ruta: '/personas' });

    expect(await screen.findByText(/7 de 12 personas ya declararon sus temas/)).toBeInTheDocument();
    expect(screen.getByText('Inglés técnico')).toBeInTheDocument();
    expect(screen.getByText('5 quieren aprenderlo')).toBeInTheDocument();
    expect(screen.queryByText('1 quieren aprenderlo')).not.toBeInTheDocument();
    expect(screen.getByText('3 pueden enseñarlo')).toBeInTheDocument();
  });

  describe('quitar y devolver el acceso', () => {
    const conAna = (extra: Record<string, unknown> = {}) =>
      simularSesionIniciada(RRHH_PLANTA, {
        'GET /identity/personas': { status: 200, cuerpo: [MARCELA, ANA] },
        'GET /identity/areas': { status: 200, cuerpo: AREAS },
        ...extra,
      });

    it('solo se le ofrece sobre quien participa, nunca sobre quien administra', async () => {
      conAna();
      renderizar(<App />, { ruta: '/personas' });

      // Si RRHH pudiera apagar a otra cuenta de RRHH —o a la suya— la empresa podría quedarse
      // sin nadie que la administre. El servidor lo rechaza; la pantalla ni lo ofrece.
      const deAna = within(await pantallaDe('Ana Vera'));
      expect(deAna.getByRole('button', { name: 'Desactivar' })).toBeInTheDocument();

      const deMarcela = within(await pantallaDe('Marcela Ruiz'));
      expect(deMarcela.queryByRole('button', { name: 'Desactivar' })).toBeNull();
    });

    it('pide confirmación y explica que no se borra nada', async () => {
      const api = conAna({
        'POST /identity/personas/p-3/desactivar': {
          status: 200,
          cuerpo: { ...ANA, estado: 'SUSPENDIDO' },
        },
      });
      const usuario = userEvent.setup();
      renderizar(<App />, { ruta: '/personas' });

      await usuario.click(
        within(await pantallaDe('Ana Vera')).getByRole('button', { name: 'Desactivar' }),
      );

      const dialogo = within(screen.getByRole('dialog', { name: 'Quitarle el acceso' }));
      expect(dialogo.getByText(/No se borra nada/)).toBeInTheDocument();
      // Mientras no se confirme, no se llamó a nadie.
      expect(api.veces('POST /identity/personas/p-3/desactivar')).toBe(0);

      await usuario.click(dialogo.getByRole('button', { name: 'Quitar el acceso' }));

      await waitFor(() => expect(api.veces('POST /identity/personas/p-3/desactivar')).toBe(1));
      expect(await screen.findByRole('status')).toHaveTextContent('Ana Vera ya no puede entrar.');
    });

    it('cancelar no cambia nada', async () => {
      const api = conAna();
      const usuario = userEvent.setup();
      renderizar(<App />, { ruta: '/personas' });

      await usuario.click(
        within(await pantallaDe('Ana Vera')).getByRole('button', { name: 'Desactivar' }),
      );
      await usuario.click(
        within(screen.getByRole('dialog', { name: 'Quitarle el acceso' })).getByRole('button', {
          name: 'Cancelar',
        }),
      );

      expect(screen.queryByRole('dialog', { name: 'Quitarle el acceso' })).toBeNull();
      expect(api.veces('POST /identity/personas/p-3/desactivar')).toBe(0);
    });

    it('a quien está sin acceso se le ofrece reactivar, y eso no se confirma', async () => {
      const api = simularSesionIniciada(RRHH_PLANTA, {
        'GET /identity/personas': {
          status: 200,
          cuerpo: [MARCELA, { ...ANA, estado: 'SUSPENDIDO' }],
        },
        'GET /identity/areas': { status: 200, cuerpo: AREAS },
        'POST /identity/personas/p-3/activar': { status: 200, cuerpo: ANA },
      });
      const usuario = userEvent.setup();
      renderizar(<App />, { ruta: '/personas' });

      const fila = within(await pantallaDe('Ana Vera'));
      expect(fila.getByText('Sin acceso')).toBeInTheDocument();
      await usuario.click(fila.getByRole('button', { name: 'Reactivar' }));

      await waitFor(() => expect(api.veces('POST /identity/personas/p-3/activar')).toBe(1));
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Ana Vera vuelve a tener acceso.',
      );
    });
  });

  it('el equipo de ENACTIVA no administra la gente de las empresas', async () => {
    simularSesionIniciada(ADMIN_PRINCIPAL, {
      'GET /identity/empresas': { status: 200, cuerpo: [] },
    });
    renderizar(<App />, { ruta: '/personas' });

    expect(
      await screen.findByRole('heading', { name: 'No tienes acceso a esta sección' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Personas' })).not.toBeInTheDocument();
  });

  it('RRHH no ve el panel de empresas del piloto', async () => {
    simularSesionIniciada(RRHH_PLANTA, rutasBase);
    renderizar(<App />, { ruta: '/personas' });

    expect(await screen.findByRole('link', { name: 'Personas' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Empresas' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Métricas' })).not.toBeInTheDocument();
  });
});
