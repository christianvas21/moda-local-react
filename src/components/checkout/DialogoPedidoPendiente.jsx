import { useNavigate } from 'react-router'
import { usePedidoPendiente } from '../../hooks/usePedidoPendiente.js'
import Boton from '../ui/Boton.jsx'
import Dialogo from '../ui/Dialogo.jsx'

// "¿Enviaste tu pedido?" (FR-028, US3-8, US3-19). Aparece sobre cualquier pantalla mientras exista
// la marca de pedido pendiente, también al volver a abrir la tienda. No se cierra con Escape: el
// cliente debe responder, porque la tienda no puede saber si el mensaje se envió.

export default function DialogoPedidoPendiente() {
  const { pendiente, confirmarEnviado, reintentar } = usePedidoPendiente()
  const navegar = useNavigate()

  const yaLoEnvie = () => {
    confirmarEnviado()
    navegar('/carrito?enviado=1')
  }

  return (
    <Dialogo abierto={pendiente} titulo="¿Enviaste tu pedido?" permitirEscape={false}>
      <p className="mb-6 leading-relaxed text-tinta-suave">
        Si ya enviaste el mensaje en WhatsApp, confírmalo para vaciar tu carrito. Si no se envió, tu carrito y
        tus datos de entrega se conservan para volver a intentarlo.
      </p>
      <div className="flex flex-col gap-3">
        <Boton anchoCompleto onClick={yaLoEnvie}>
          Sí, ya lo envié
        </Boton>
        <Boton anchoCompleto variante="secundaria" onClick={reintentar}>
          No, volver a intentar
        </Boton>
      </div>
    </Dialogo>
  )
}
