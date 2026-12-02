import { useId, useState, type ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type Props = Omit<ComponentProps<'input'>, 'type'>;

/**
 * Campo de contraseña con el ojito para verla.
 *
 * Existe porque escribir una contraseña a ciegas en un teléfono es la primera causa de «no
 * puedo entrar»: el teclado corrige, el dedo falla y nadie sabe en qué se equivocó. Mostrarla
 * es decisión de quien la escribe, así que el botón **nunca** empieza activado y vuelve a
 * ocultarse en cuanto la persona lo pide.
 *
 * El botón es `tabIndex={-1}` a propósito: quien navega con el teclado va del campo al
 * siguiente, no a un interruptor que no necesita.
 */
export function InputPassword({ className, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const idAyuda = useId();

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? 'text' : 'password'}
        // Sitio para el botón, para que el texto no se meta debajo.
        className={cn('pr-11', className)}
      />
      <button
        type="button"
        tabIndex={-1}
        onClick={() => setVisible((antes) => !antes)}
        // El nombre dice qué va a pasar al pulsarlo, y `aria-pressed` en qué estado está: un
        // lector de pantalla tiene que poder saber si la contraseña está a la vista.
        aria-label={visible ? 'Ocultar la contraseña' : 'Mostrar la contraseña'}
        aria-pressed={visible}
        aria-describedby={idAyuda}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-md text-texto-suave hover:text-marca focus-visible:outline-2 focus-visible:outline-marca"
      >
        {visible ? <OjoTachado /> : <Ojo />}
      </button>
      <span id={idAyuda} className="sr-only">
        Si la muestras, queda visible en pantalla para quien esté cerca.
      </span>
    </div>
  );
}

const trazo = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

function Ojo() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" {...trazo}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function OjoTachado() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" {...trazo}>
      <path d="M3 3l18 18" />
      <path d="M10.6 6.1A8.6 8.6 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-3.2 3.8" />
      <path d="M6.3 7.9A16 16 0 0 0 2.5 12S6 18 12 18a9 9 0 0 0 3.3-.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  );
}
