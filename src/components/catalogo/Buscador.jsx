import { useEffect, useId, useRef, useState } from 'react'

// Buscador por nombre (FR-004). Los resultados cambian mientras se escribe.
// El texto escrito vive en un estado propio: la URL se actualiza un instante después de cada tecla
// y, si el campo dependiera solo de ella, al escribir rápido se perderían letras.
// Desde afuera (botón "Limpiar búsqueda" del estado vacío, ir atrás) se sincroniza cuando el campo
// no tiene el foco.
export default function Buscador({ valor, onCambiar, onLimpiar }) {
  const id = useId()
  const campo = useRef(null)
  const [texto, setTexto] = useState(valor)

  useEffect(() => {
    if (document.activeElement !== campo.current) setTexto(valor)
  }, [valor])

  const cambiar = (nuevo) => {
    setTexto(nuevo)
    onCambiar(nuevo)
  }

  const limpiar = () => {
    setTexto('')
    onLimpiar()
    campo.current?.focus()
  }

  return (
    <div role="search" className="relative">
      <label htmlFor={id} className="sr-only">
        Buscar prendas
      </label>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-tinta-suave"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <circle cx="11" cy="11" r="7" />
        <path strokeLinecap="round" d="m20 20-3.5-3.5" />
      </svg>
      <input
        ref={campo}
        id={id}
        type="search"
        value={texto}
        onChange={(evento) => cambiar(evento.target.value)}
        placeholder="Buscar por nombre"
        autoComplete="off"
        enterKeyHint="search"
        className="min-h-tactil w-full rounded-control border border-tinta/20 bg-superficie py-2 pl-10 pr-12 text-base placeholder:text-tinta-suave [&::-webkit-search-cancel-button]:hidden"
      />
      {texto && (
        <button
          type="button"
          onClick={limpiar}
          aria-label="Limpiar búsqueda"
          className="absolute right-0 top-0 inline-flex size-tactil items-center justify-center rounded-control text-tinta-suave hover:text-tinta"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      )}
    </div>
  )
}
