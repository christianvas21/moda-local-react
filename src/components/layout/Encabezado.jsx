import { Link } from 'react-router'
import AccesoSesion from './AccesoSesion.jsx'
import IndicadorCarrito from './IndicadorCarrito.jsx'

// Encabezado común: logo con enlace al catálogo, acceso de sesión (FR-046) e indicador del
// carrito (FR-016), visibles en todas las pantallas.

export default function Encabezado() {
  return (
    <header className="sticky top-0 z-10 border-b border-borde bg-fondo/95 backdrop-blur">
      <div className="mx-auto flex max-w-tienda items-center justify-between gap-4 px-4 py-2 md:px-6">
        <Link
          to="/"
          className="inline-flex min-h-tactil shrink-0 items-center font-titulo text-2xl font-semibold tracking-tight"
        >
          Moda Local
        </Link>
        <nav aria-label="Acciones de la tienda" className="flex min-w-0 items-center gap-1 sm:gap-3">
          <AccesoSesion />
          <IndicadorCarrito />
        </nav>
      </div>
    </header>
  )
}
