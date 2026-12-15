import Boton from './Boton.jsx'

// Estado de vacío o de error con título, texto explicativo y una acción (FR-038).
// accion: { etiqueta: string, onClick?: () => void, to?: string }

function IconoVacio() {
  return (
    <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12l-1 13H7L6 7Z" />
      <path strokeLinecap="round" d="M9 7a3 3 0 0 1 6 0" />
    </svg>
  )
}

function IconoError() {
  return (
    <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" d="M12 7.5v5.5M12 16.5h.01" />
    </svg>
  )
}

export default function EstadoMensaje({ tipo = 'vacio', titulo, texto, accion }) {
  const esError = tipo === 'error'

  return (
    <section
      role={esError ? 'alert' : 'status'}
      className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-12 text-center"
    >
      <span className={esError ? 'text-error' : 'text-tinta-suave'}>
        {esError ? <IconoError /> : <IconoVacio />}
      </span>
      <h2 className="text-xl font-semibold">{titulo}</h2>
      {texto && <p className="text-tinta-suave">{texto}</p>}
      {accion && (
        <Boton variante="secundaria" to={accion.to} onClick={accion.onClick} className="mt-2">
          {accion.etiqueta}
        </Boton>
      )}
    </section>
  )
}
