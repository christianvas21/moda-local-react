import { Outlet } from 'react-router'
import DialogoPedidoPendiente from '../checkout/DialogoPedidoPendiente.jsx'
import Encabezado from './Encabezado.jsx'

// Estructura común de todas las páginas (ruta de diseño de React Router):
// enlace para saltar al contenido, encabezado y contenido principal, celular primero.
// El diálogo "¿Enviaste tu pedido?" vive aquí para aparecer en cualquier ruta (FR-028).

export default function DisenoPrincipal() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        // Con el foco se ve como un botón de al menos 44 px de alto (FR-043).
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-20 focus:inline-flex focus:min-h-tactil focus:items-center focus:rounded-control focus:bg-superficie focus:px-4 focus:shadow-tarjeta"
      >
        Saltar al contenido
      </a>
      <Encabezado />
      <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-tienda flex-1 px-4 py-6 md:px-6 md:py-10">
        <Outlet />
      </main>
      <DialogoPedidoPendiente />
    </div>
  )
}
