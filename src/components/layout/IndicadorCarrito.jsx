import { NavLink } from 'react-router'
import { useCarrito } from '../../hooks/useCarrito.jsx'

// Indicador del carrito en el encabezado, visible en todas las pantallas (FR-016).
// Muestra la cantidad total de prendas (suma de cantidades), también cuando es 0.

function IconoBolsa() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path strokeLinejoin="round" d="M5.5 8h13l-1 12.5h-11L5.5 8Z" />
      <path strokeLinecap="round" d="M9 10V7a3 3 0 0 1 6 0v3" />
    </svg>
  )
}

export default function IndicadorCarrito() {
  const { cantidadPrendas } = useCarrito()
  const etiqueta = `Carrito, ${cantidadPrendas} ${cantidadPrendas === 1 ? 'prenda' : 'prendas'}`

  return (
    <NavLink
      to="/carrito"
      aria-label={etiqueta}
      className={({ isActive }) =>
        // shrink-0: con la sesión iniciada en 360 px no se encoge por debajo de 44 px (FR-043).
        'relative inline-flex size-tactil shrink-0 items-center justify-center rounded-control transition-colors hover:bg-borde/60 ' +
        (isActive ? 'text-acento' : 'text-tinta')
      }
    >
      <IconoBolsa />
      <span
        aria-hidden="true"
        className="absolute right-0.5 top-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-acento px-1 text-xs font-semibold leading-5 text-white tabular-nums"
      >
        {cantidadPrendas}
      </span>
    </NavLink>
  )
}
