import { Link, useLocation } from 'react-router'
import { useSesion } from '../../hooks/useSesion.jsx'

// Acceso de sesión del encabezado (FR-046, US3-9, US3-13):
// - sin sesión: "Iniciar sesión", que vuelve a la pantalla actual;
// - con sesión: el correo y "Cerrar sesión" (no toca el carrito, FR-013; borra los datos de entrega, FR-021).

const PANTALLAS_DE_CUENTA = ['/iniciar-sesion', '/crear-cuenta']

export default function AccesoSesion() {
  const { sesion, correo, cargando, cerrarSesion } = useSesion()
  const { pathname, search } = useLocation()

  // Mientras se lee la sesión se reserva el espacio sin mostrar un estado que luego cambie.
  if (cargando) return <span aria-hidden="true" className="inline-block h-tactil w-24" />

  if (!sesion) {
    // En las pantallas de cuenta se conserva su `volver` en lugar de volver a ellas mismas.
    const destino = PANTALLAS_DE_CUENTA.includes(pathname)
      ? `/iniciar-sesion${search}`
      : `/iniciar-sesion?volver=${encodeURIComponent(pathname + search)}`
    return (
      <Link
        to={destino}
        className="inline-flex min-h-tactil items-center rounded-control px-2 text-sm font-semibold text-tinta underline-offset-4 hover:underline"
      >
        Iniciar sesión
      </Link>
    )
  }

  return (
    <div className="flex min-w-0 flex-col items-end sm:flex-row sm:items-center sm:gap-3">
      <span title={correo} className="max-w-36 truncate text-xs text-tinta-suave sm:max-w-56 sm:text-sm">
        {correo}
      </span>
      <button
        type="button"
        onClick={cerrarSesion}
        className="-my-1.5 inline-flex min-h-tactil items-center px-2 text-sm font-semibold text-tinta underline-offset-4 hover:underline sm:my-0"
      >
        Cerrar sesión
      </button>
    </div>
  )
}
