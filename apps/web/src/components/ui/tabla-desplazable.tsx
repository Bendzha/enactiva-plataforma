import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  children: ReactNode;
  /**
   * Ancho mínimo de la tabla. Por debajo de eso se desplaza en vez de apretarse.
   * Súbelo cuando la tabla tenga muchas columnas.
   */
  minimo?: string;
  className?: string;
}

/**
 * Una tabla que en pantallas angostas se desplaza de lado en vez de desbordar la página.
 *
 * Una tabla de siete columnas no cabe en un teléfono. Sin esto pasaban dos cosas a la vez: la
 * página entera se desplazaba en horizontal —y con ella el menú y los títulos— y las columnas
 * se apretaban hasta partir cada palabra en una letra por línea.
 *
 * Aquí se desplaza **solo la tabla**, con su ancho mínimo intacto para que siga siendo legible.
 * Los márgenes negativos son para que el desplazamiento llegue hasta el borde de la pantalla y
 * no quede un trozo muerto; desde `sm` todo vuelve a su sitio y la tabla cabe entera.
 *
 * No se convierte en tarjetas apiladas a propósito: estas tablas se leen comparando filas
 * —qué empresa anda mejor que cuál— y apilarlas hace justamente imposible esa lectura.
 */
export function TablaDesplazable({ children, minimo = 'min-w-[34rem]', className }: Props) {
  return (
    <div className={cn('-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0', className)}>
      <div className={minimo}>{children}</div>
    </div>
  );
}
