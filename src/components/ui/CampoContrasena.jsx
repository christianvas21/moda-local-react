import { forwardRef, useId, useState } from 'react'
import { CLASES_CAMPO } from './CampoTexto.jsx'

// Un solo campo de contraseña con el botón "Mostrar contraseña" / "Ocultar contraseña" de 44 px
// (FR-047, US3-14). No hay campo para repetir la contraseña.

const CampoContrasena = forwardRef(function CampoContrasena({ etiqueta = 'Contraseña', error, ayuda, ...props }, referencia) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const idAyuda = `${id}-ayuda`
  const idError = `${id}-error`
  const describe = [ayuda && idAyuda, error && idError].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <div className="mb-0.5 flex items-end justify-between gap-2">
        <label htmlFor={id} className="pb-1 text-sm font-semibold">
          {etiqueta}
        </label>
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-controls={id}
          className="-mr-2 inline-flex min-h-tactil items-center px-2 text-sm font-semibold text-acento underline underline-offset-4 hover:text-acento-oscuro"
        >
          {visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        </button>
      </div>
      <input
        ref={referencia}
        id={id}
        type={visible ? 'text' : 'password'}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className={`${CLASES_CAMPO} ${error ? 'border-error' : 'border-tinta/25'}`}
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

export default CampoContrasena
