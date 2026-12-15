import { Link } from 'react-router'

// Botón base de la tienda: área táctil mínima de 44 × 44 px (FR-043) y foco visible (FR-044).
// Con la propiedad `to` se muestra como enlace interno con apariencia de botón.

const BASE =
  'inline-flex min-h-tactil min-w-tactil items-center justify-center gap-2 rounded-control ' +
  'px-5 text-base font-semibold transition-colors ' +
  'disabled:cursor-not-allowed disabled:opacity-50'

const VARIANTES = {
  principal: 'bg-acento text-white hover:bg-acento-oscuro',
  secundaria: 'border border-tinta/20 bg-superficie text-tinta hover:bg-fondo',
  enlace: 'px-2 text-acento underline underline-offset-4 hover:text-acento-oscuro',
}

export default function Boton({
  variante = 'principal',
  anchoCompleto = false,
  to,
  type = 'button',
  className = '',
  children,
  ...resto
}) {
  const clases = [BASE, VARIANTES[variante] ?? VARIANTES.principal, anchoCompleto ? 'w-full' : '', className]
    .filter(Boolean)
    .join(' ')

  if (to) {
    return (
      <Link to={to} className={clases} {...resto}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} className={clases} {...resto}>
      {children}
    </button>
  )
}
