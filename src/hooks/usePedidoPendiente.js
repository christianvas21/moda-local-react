import { useCallback, useEffect, useState } from 'react'
import {
  CLAVES,
  borrarDatosEntrega,
  borrarPedidoPendiente,
  guardarPedidoPendiente,
  leerPedidoPendiente,
} from '../services/almacenamientoLocal.js'
import { useCarrito } from './useCarrito.jsx'

// Marca de pedido pendiente (data-model.md §2 "Pedido pendiente.abiertoEn", FR-028, research.md D-14).
// Mientras exista, la tienda pregunta "¿Enviaste tu pedido?". La marca vive en localStorage
// (`moda-local:pedido-pendiente:v1`), así la pregunta reaparece al volver a abrir la tienda (US3-19).
// - `pendiente` se recalcula al montar, al volver a la pestaña (visibilitychange), cuando otra
//   pestaña cambia la marca y cuando otra parte de esta pestaña la cambia.
// - El carrito solo se vacía con confirmarEnviado().

const EVENTO_CAMBIO = 'moda-local:pedido-pendiente'
const hayPendiente = () => leerPedidoPendiente() !== null
const avisarCambio = () => window.dispatchEvent(new Event(EVENTO_CAMBIO))

export function usePedidoPendiente() {
  const { vaciar } = useCarrito()
  const [pendiente, setPendiente] = useState(hayPendiente)

  useEffect(() => {
    const recalcular = () => setPendiente(hayPendiente())
    const alCambiarAlmacen = (evento) => {
      if (evento.key === CLAVES.pedidoPendiente || evento.key === null) recalcular()
    }
    const alCambiarVisibilidad = () => {
      if (document.visibilityState === 'visible') recalcular()
    }
    recalcular()
    document.addEventListener('visibilitychange', alCambiarVisibilidad)
    window.addEventListener('storage', alCambiarAlmacen)
    window.addEventListener(EVENTO_CAMBIO, recalcular)
    return () => {
      document.removeEventListener('visibilitychange', alCambiarVisibilidad)
      window.removeEventListener('storage', alCambiarAlmacen)
      window.removeEventListener(EVENTO_CAMBIO, recalcular)
    }
  }, [])

  /** Se llama justo antes de abrir WhatsApp con el pedido. */
  const marcarPendiente = useCallback(() => {
    guardarPedidoPendiente()
    setPendiente(true)
    avisarCambio()
  }, [])

  /** "Sí, ya lo envié": vacía el carrito, borra los datos de entrega y la marca. */
  const confirmarEnviado = useCallback(() => {
    vaciar()
    borrarDatosEntrega()
    borrarPedidoPendiente()
    setPendiente(false)
    avisarCambio()
  }, [vaciar])

  /** "No, volver a intentar": solo borra la marca; carrito y datos de entrega se conservan. */
  const reintentar = useCallback(() => {
    borrarPedidoPendiente()
    setPendiente(false)
    avisarCambio()
  }, [])

  return { pendiente, marcarPendiente, confirmarEnviado, reintentar }
}
