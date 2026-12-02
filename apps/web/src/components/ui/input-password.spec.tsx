import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { InputPassword } from '@/components/ui/input-password';

describe('Campo de contraseña con el ojito', () => {
  it('empieza oculta: mostrarla es decisión de quien la escribe', () => {
    render(<InputPassword aria-label="Contraseña" />);

    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Mostrar la contraseña' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('la muestra y la vuelve a ocultar', async () => {
    const usuario = userEvent.setup();
    render(<InputPassword aria-label="Contraseña" />);

    await usuario.type(screen.getByLabelText('Contraseña'), 'mi-clave-secreta');
    await usuario.click(screen.getByRole('button', { name: 'Mostrar la contraseña' }));

    // Que se lea de verdad: el tipo cambia a texto, no es solo un icono distinto.
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'text');
    expect(screen.getByDisplayValue('mi-clave-secreta')).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Ocultar la contraseña' }));
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'password');
  });

  it('el botón no roba el tabulador', async () => {
    const usuario = userEvent.setup();
    render(
      <>
        <InputPassword aria-label="Contraseña" />
        <button type="button">Siguiente</button>
      </>,
    );

    await usuario.tab();
    expect(screen.getByLabelText('Contraseña')).toHaveFocus();

    // Quien navega con el teclado va al botón del formulario, no al interruptor del ojito.
    await usuario.tab();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toHaveFocus();
  });
});
