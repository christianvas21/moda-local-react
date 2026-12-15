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
