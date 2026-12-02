import {
  ETIQUETAS_ROL,
  participaEnLaRed,
  type PersonaResumen,
  type ResultadoImportacion,
} from '@enactiva/shared';
import { useState } from 'react';
import { InteresesDeclarados } from '@/components/metricas/InteresesDeclarados';
import { ImportarPersonas } from '@/components/personas/ImportarPersonas';
import { InvitarPersona } from '@/components/personas/InvitarPersona';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Kpi } from '@/components/ui/kpi';
import { Reconocimiento } from '@/components/valoracion/Reconocimiento';
import { useCambiarAccesoPersona, usePersonas, useReenviarInvitacionPersona } from '@/lib/personas';

/** Cómo se la nombra en pantalla: si todavía no activó su cuenta, por su correo. */
function nombreDe(persona: PersonaResumen): string {
  return persona.nombre ? `${persona.nombre} ${persona.apellido ?? ''}`.trim() : persona.email;
}

export function PersonasPage() {
  const { data: personas, isPending, isError } = usePersonas();
  const reenviar = useReenviarInvitacionPersona();
  const [invitarAbierto, setInvitarAbierto] = useState(false);
  const [viendo, setViendo] = useState<PersonaResumen | null>(null);
  const [importarAbierto, setImportarAbierto] = useState(false);
  const [desactivando, setDesactivando] = useState<PersonaResumen | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const acceso = useCambiarAccesoPersona();

  const activas = (personas ?? []).filter((p) => p.estado === 'ACTIVO').length;
  const invitadas = (personas ?? []).filter((p) => p.estado === 'INVITADO').length;

  const alImportar = (resultado: ResultadoImportacion) => {
    const areas =
      resultado.areasCreadas.length > 0
        ? ` Se crearon las áreas: ${resultado.areasCreadas.join(', ')}.`
        : '';
    setAviso(
      `Se invitó a ${resultado.invitadas} personas.` +
        (resultado.conError > 0 ? ` ${resultado.conError} filas quedaron fuera por errores.` : '') +
        areas,
    );
  };

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Personas</h1>
          <p className="text-sm text-texto-suave">
            Quiénes participan de la capacitación interna en tu organización
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setImportarAbierto(true)}>
            Importar CSV
          </Button>
          <Button onClick={() => setInvitarAbierto(true)}>+ Invitar persona</Button>
        </div>
      </header>

      {aviso && (
        <p role="status" className="mb-6 rounded-md bg-marca-suave px-3 py-2 text-sm text-marca">
          {aviso}
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4">
        <Kpi etiqueta="Personas activas" valor={personas ? activas : '—'} />
        <Kpi etiqueta="Invitaciones pendientes" valor={personas ? invitadas : '—'} />
      </div>

      <InteresesDeclarados />

      {isPending && <p className="text-sm text-texto-suave">Cargando personas…</p>}
      {isError && <Alert>No pudimos cargar las personas. Actualiza la página.</Alert>}

      {personas?.length === 0 && (
        <Card>
          <CardTitle>Todavía no hay nadie cargado</CardTitle>
          <CardDescription>
            Invita a una persona o importa tu lista en CSV para partir.
          </CardDescription>
        </Card>
      )}

      {personas && personas.length > 0 && (
        <ul className="space-y-3">
          {personas.map((persona) => (
            <li
              key={persona.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-borde bg-white p-4"
            >
              <div className="min-w-48 grow">
                <div className="font-semibold">
                  {persona.nombre
                    ? `${persona.nombre} ${persona.apellido ?? ''}`.trim()
                    : persona.email}
                </div>
                <div className="text-xs text-texto-suave">
                  {persona.nombre && `${persona.email} · `}
                  {persona.areaNombre ?? 'Sin área'}
                  {persona.cargo && ` · ${persona.cargo}`}
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {persona.roles.map((rol) => (
                  <Badge key={rol} variant="neutro">
                    {ETIQUETAS_ROL[rol]}
                  </Badge>
                ))}
              </div>

              {persona.estado === 'INVITADO' && <Badge variant="pendiente">Invitada</Badge>}
              {persona.estado === 'SUSPENDIDO' && <Badge variant="neutro">Sin acceso</Badge>}

              {persona.estado === 'INVITADO' && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={reenviar.isPending}
                  onClick={async () => {
                    await reenviar.mutateAsync(persona.id);
                    setAviso(`Invitación reenviada a ${persona.email}.`);
                  }}
                >
                  Reenviar invitación
                </Button>
              )}

              {/*
               * Es la única puerta a la moderación de referencias desde que RRHH dejó de tener
               * «Mi perfil» (2026-11-11). Antes el botón «Ocultar» solo aparecía ahí, donde
               * además no tenía sentido: habría estado moderando referencias sobre sí misma.
               */}
              {persona.estado === 'ACTIVO' && (
                <Button variant="outline" size="sm" onClick={() => setViendo(persona)}>
                  Ver reconocimiento
                </Button>
              )}

              {/*
               * Quitar el acceso se confirma; devolverlo no. No es simetría por descuido: uno
               * deja a alguien fuera de la plataforma y el otro lo repone, y solo el primero
               * sorprende si se pulsa por error.
               */}
              {persona.estado === 'ACTIVO' && participaEnLaRed(persona.roles) && (
                <Button variant="outline" size="sm" onClick={() => setDesactivando(persona)}>
                  Desactivar
                </Button>
              )}
              {persona.estado === 'SUSPENDIDO' && participaEnLaRed(persona.roles) && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={acceso.isPending}
                  onClick={async () => {
                    await acceso.mutateAsync({ id: persona.id, activar: true });
                    setAviso(`${nombreDe(persona)} vuelve a tener acceso.`);
                  }}
                >
                  Reactivar
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      <Dialog
        abierto={viendo !== null}
        titulo={
          viendo
            ? `${viendo.nombre ?? viendo.email} ${viendo.apellido ?? ''}`.trim()
            : 'Reconocimiento'
        }
        descripcion="Lo que recibe por enseñar, y las referencias que le escribieron."
        variante="lateral"
        onCerrar={() => setViendo(null)}
      >
        {viendo && <Reconocimiento usuarioId={viendo.id} />}
      </Dialog>

      <Dialog
        abierto={desactivando !== null}
        titulo="Quitarle el acceso"
        descripcion={
          desactivando
            ? `${nombreDe(desactivando)} dejará de poder entrar a la plataforma.`
            : undefined
        }
        onCerrar={() => setDesactivando(null)}
      >
        <p className="text-sm text-texto-suave">
          No se borra nada: sus talleres, sus inscripciones y lo que declaró siguen donde están,
          porque de eso cuelga la participación de otra gente. Si tenía la sesión abierta, se le
          cierra ahora. Puedes devolverle el acceso cuando quieras.
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setDesactivando(null)}>
            Cancelar
          </Button>
          <Button
            disabled={acceso.isPending}
            onClick={async () => {
              if (!desactivando) return;
              await acceso.mutateAsync({ id: desactivando.id, activar: false });
              setAviso(`${nombreDe(desactivando)} ya no puede entrar.`);
              setDesactivando(null);
            }}
          >
            {acceso.isPending ? 'Quitando…' : 'Quitar el acceso'}
          </Button>
        </div>
      </Dialog>

      <InvitarPersona
        abierto={invitarAbierto}
        onCerrar={() => setInvitarAbierto(false)}
        onInvitada={(email) => setAviso(`Invitación enviada a ${email}.`)}
      />

      <ImportarPersonas
        abierto={importarAbierto}
        onCerrar={() => setImportarAbierto(false)}
        onImportado={alImportar}
      />
    </section>
  );
}
