import { Link } from 'react-router'
import IndicadorCarrito from './IndicadorCarrito.jsx'

// Encabezado común: logo con enlace al catálogo y zona de acciones
// (indicador del carrito; el acceso de sesión se agrega en T058).

export default function Encabezado() {
  return (
    <header className="sticky top-0 z-10 border-b border-borde bg-fondo/95 backdrop-blur">
      <div className="mx-auto flex max-w-tienda items-center justify-between gap-4 px-4 py-2 md:px-6">
        <Link
          to="/"
          className="inline-flex min-h-tactil items-center font-titulo text-2xl font-semibold tracking-tight"
        >
          Moda Local
        </Link>
        <nav aria-label="Acciones de la tienda" className="flex items-center gap-1 sm:gap-3">
          {/* El acceso de sesión (T058) se agrega antes del indicador en la fase de US3 */}
          <IndicadorCarrito />
        </nav>
      </div>
    </header>
  )
}
