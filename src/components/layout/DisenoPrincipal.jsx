import { Outlet } from 'react-router'
import Encabezado from './Encabezado.jsx'

// Estructura común de todas las páginas (ruta de diseño de React Router):
// enlace para saltar al contenido, encabezado y contenido principal, celular primero.
// El diálogo "¿Enviaste tu pedido?" se monta aquí en T064.

export default function DisenoPrincipal() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-20 focus:rounded-control focus:bg-superficie focus:px-4 focus:py-3 focus:shadow-tarjeta"
      >
        Saltar al contenido
      </a>
      <Encabezado />
      <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-tienda flex-1 px-4 py-6 md:px-6 md:py-10">
        <Outlet />
      </main>
    </div>
  )
}
