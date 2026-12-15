// Apertura de WhatsApp con el número de la tienda (research.md D-13, contracts/whatsapp.md §1).
// El número viene de VITE_WHATSAPP_TIENDA (FR-031); si falta o no es válido, los botones de WhatsApp
// se desactivan y se muestra MSJ-WHATSAPP-NO-DISPONIBLE.
import { construirEnlaceWhatsApp, numeroWhatsAppValido } from '../utils/mensajesWhatsapp.js'
import { configuracion } from './configuracion.js'

export const whatsappDisponible = numeroWhatsAppValido(configuracion.whatsappTienda)

/**
 * Abre la conversación con el mensaje ya escrito. Debe llamarse dentro del mismo clic del cliente
 * para que el navegador no bloquee la pestaña nueva. Devuelve false si no hay número válido.
 */
export function abrirWhatsApp(mensaje) {
  if (!whatsappDisponible) return false
  window.open(construirEnlaceWhatsApp(configuracion.whatsappTienda, mensaje), '_blank', 'noopener')
  return true
}

/**
 * Envío del pedido con comprobación previa (CR-001, FR-057, research.md D-22).
 * Se llama dentro del clic: abre ya una pestaña en blanco ("Preparando tu pedido…"), que el navegador
 * nunca bloquea, para poder esperar la comprobación de disponibilidad sin perder el gesto del cliente.
 * Devuelve:
 * - `abrir(mensaje)`: lleva esa pestaña a WhatsApp (sin acceso de vuelta a la tienda, como `noopener`);
 *   si el navegador no dio pestaña, la abre con `abrirWhatsApp`. Devuelve false sin número válido.
 * - `cancelar()`: cierra la pestaña preparada (pedido bloqueado o sin conexión).
 */
export function prepararVentana() {
  let ventana = null
  try {
    ventana = window.open('', '_blank')
  } catch {
    ventana = null
  }
  if (ventana) {
    try {
      ventana.document.title = 'Moda Local'
      ventana.document.body.style.cssText =
        'font-family: system-ui, sans-serif; display: grid; place-items: center; min-height: 90vh; color: #2b2522'
      ventana.document.body.textContent = 'Preparando tu pedido…'
    } catch {
      // Sin acceso al documento de la pestaña: no es necesario para continuar.
    }
  }

  const disponible = () => ventana && !ventana.closed

  return {
    abrir(mensaje) {
      if (!whatsappDisponible) {
        this.cancelar()
        return false
      }
      if (!disponible()) return abrirWhatsApp(mensaje)
      ventana.opener = null
      ventana.location.replace(construirEnlaceWhatsApp(configuracion.whatsappTienda, mensaje))
      return true
    },
    cancelar() {
      if (disponible()) ventana.close()
    },
  }
}
