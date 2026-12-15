import { forwardRef, useId } from 'react'

// Campo de formulario con etiqueta visible, ayuda opcional y error asociado (FR-044, FR-036).
// - El error se enlaza con aria-describedby y marca aria-invalid.
// - `multilinea` usa un área de texto (por ejemplo, referencias con saltos de línea).
// - Alto mínimo de 44 px (FR-043).

export const CLASES_CAMPO =
  'block w-full rounded-control border bg-superficie px-3 py-2.5 text-base text-tinta placeholder:text-tinta-suave/70 ' +
  'min-h-tactil transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-acento ' +
  'aria-invalid:border-error'

const CampoTexto = forwardRef(function CampoTexto(
  { etiqueta, error, ayuda, multilinea = false, opcional = false, className = '', ...props },
  referencia,
) {
  const id = useId()
  const idAyuda = `${id}-ayuda`
  const idError = `${id}-error`
  const describe = [ayuda && idAyuda, error && idError].filter(Boolean).join(' ') || undefined
  const Control = multilinea ? 'textarea' : 'input'

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {etiqueta}
        {opcional && <span className="font-normal text-tinta-suave"> (opcional)</span>}
      </label>
      <Control
        ref={referencia}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe}
        className={`${CLASES_CAMPO} ${error ? 'border-error' : 'border-tinta/25'} ${multilinea ? 'min-h-24 resize-y' : ''}`}
        {...props}
      />
      {ayuda && (
        <p id={idAyuda} className="mt-1.5 text-sm text-tinta-suave">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={idError} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
})

export default CampoTexto
