import { useId } from 'react'

// Buscador por nombre (FR-004). Los resultados cambian mientras se escribe.
export default function Buscador({ valor, onCambiar, onLimpiar }) {
  const id = useId()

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
        id={id}
        type="search"
        value={valor}
        onChange={(evento) => onCambiar(evento.target.value)}
        placeholder="Buscar por nombre"
        autoComplete="off"
        enterKeyHint="search"
        className="min-h-tactil w-full rounded-control border border-tinta/20 bg-superficie py-2 pl-10 pr-12 text-base placeholder:text-tinta-suave [&::-webkit-search-cancel-button]:hidden"
      />
      {valor && (
        <button
          type="button"
          onClick={onLimpiar}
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
