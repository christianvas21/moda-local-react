import { Navigate, useLocation } from 'react-router'
import { useSesion } from '../../hooks/useSesion.jsx'

// Ruta protegida (FR-017, FR-018, research.md D-09, contracts/rutas.md):
// - mientras se lee la sesión, un estado de carga (nunca el contenido);
// - sin sesión, a iniciar sesión con `volver` = ruta actual;
// - con sesión, el contenido.

export default function RutaProtegida({ children }) {
  const { sesion, cargando } = useSesion()
  const ubicacion = useLocation()

  if (cargando) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-16 text-tinta-suave">
        <span aria-hidden="true" className="size-8 animate-spin rounded-full border-2 border-borde border-t-acento" />
        Comprobando tu sesión…
      </div>
    )
  }

  if (!sesion) {
    const volver = encodeURIComponent(ubicacion.pathname + ubicacion.search)
    return <Navigate to={`/iniciar-sesion?volver=${volver}`} replace />
  }

  return children
}
