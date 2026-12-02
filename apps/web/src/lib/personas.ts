import type {
  AreaResumen,
  CrearAreaInput,
  InvitarPersonaInput,
  PersonaResumen,
  ResultadoImportacion,
  VistaPreviaImportacion,
} from '@enactiva/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { pedir } from '@/lib/api';

const CLAVE_PERSONAS = ['personas'] as const;
const CLAVE_AREAS = ['areas'] as const;

export function usePersonas() {
  return useQuery({
    queryKey: CLAVE_PERSONAS,
    queryFn: () => pedir<PersonaResumen[]>('/identity/personas'),
  });
}

export function useAreas() {
  return useQuery({
    queryKey: CLAVE_AREAS,
    queryFn: () => pedir<AreaResumen[]>('/identity/areas'),
  });
}

function useRefrescar() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: CLAVE_PERSONAS });
    void queryClient.invalidateQueries({ queryKey: CLAVE_AREAS });
  };
}

export function useInvitarPersona() {
  const refrescar = useRefrescar();
  return useMutation({
    mutationFn: (datos: InvitarPersonaInput) =>
      pedir<PersonaResumen>('/identity/personas', { method: 'POST', body: JSON.stringify(datos) }),
    onSuccess: refrescar,
  });
}

export function useReenviarInvitacionPersona() {
  const refrescar = useRefrescar();
  return useMutation({
    mutationFn: (id: string) =>
      pedir<PersonaResumen>(`/identity/personas/${id}/invitacion/reenviar`, { method: 'POST' }),
    onSuccess: refrescar,
  });
}

/**
 * Quitarle el acceso a alguien, o devolvérselo. No borra nada: la cuenta queda sin poder entrar
 * y todo lo suyo sigue en su sitio.
 */
export function useCambiarAccesoPersona() {
  const refrescar = useRefrescar();
  return useMutation({
    mutationFn: ({ id, activar }: { id: string; activar: boolean }) =>
      pedir<PersonaResumen>(`/identity/personas/${id}/${activar ? 'activar' : 'desactivar'}`, {
        method: 'POST',
      }),
    onSuccess: refrescar,
  });
}

export function useCrearArea() {
  const refrescar = useRefrescar();
  return useMutation({
    mutationFn: (datos: CrearAreaInput) =>
      pedir<AreaResumen>('/identity/areas', { method: 'POST', body: JSON.stringify(datos) }),
    onSuccess: refrescar,
  });
}

/** Revisa el CSV sin escribir nada en la base. */
export function useVistaPreviaImportacion() {
  return useMutation({
    mutationFn: (contenido: string) =>
      pedir<VistaPreviaImportacion>('/identity/personas/importar/vista-previa', {
        method: 'POST',
        body: JSON.stringify({ contenido }),
      }),
  });
}

export function useImportarPersonas() {
  const refrescar = useRefrescar();
  return useMutation({
    mutationFn: (contenido: string) =>
      pedir<ResultadoImportacion>('/identity/personas/importar', {
        method: 'POST',
        body: JSON.stringify({ contenido }),
      }),
    onSuccess: refrescar,
  });
}
