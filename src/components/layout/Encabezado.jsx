import { Link } from 'react-router'

// Encabezado común: logo con enlace al catálogo y zona de acciones.
// La zona de acciones recibirá el indicador del carrito (T042) y el acceso de sesión (T058).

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
          {/* Indicador del carrito y acceso de sesión: se agregan en las fases de US2 y US3 */}
        </nav>
      </div>
    </header>
  )
}
