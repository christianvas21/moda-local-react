import { formatearPrecio } from './formatoPrecio.js'
import { AVISO_ENVIO, LINEA_PAGO } from './textosFijos.js'

// Mensajes y enlaces de WhatsApp (contracts/whatsapp.md, research.md D-13).
// Funciones puras: no abren nada; la apertura vive en src/services/whatsappService.js.

/** Deja solo los dígitos del número: quita `+`, espacios y guiones. */
export function normalizarNumero(numero) {
  return String(numero ?? '').replace(/[+\s-]/g, '')
}

/** Número en formato internacional: 8 a 15 dígitos tras quitar `+`, espacios y guiones (§1). */
export function numeroWhatsAppValido(numero) {
  return /^\d{8,15}$/.test(normalizarNumero(numero))
}

/** https://wa.me/{numero}?text={encodeURIComponent(mensaje)} (§1). */
export function construirEnlaceWhatsApp(numero, mensaje) {
  return `https://wa.me/${normalizarNumero(numero)}?text=${encodeURIComponent(mensaje)}`
}

const recortar = (texto) => String(texto ?? '').trim()

/**
 * Mensaje del pedido según PLANTILLA-PEDIDO (§2). Los textos del cliente se copian tal cual
 * (solo se quitan espacios de los extremos) y las referencias conservan sus saltos de línea.
 * @param {{ nombre: string, talla: string, cantidad: number, subtotalCentavos: number }[]} lineas
 *   líneas disponibles del carrito, en su orden
 * @param {number} totalCentavos total del carrito; debe ser la suma exacta de los subtotales
 * @param {{ nombreCompleto: string, telefono: string, direccion: string, referencias?: string }} entrega
 */
export function construirMensajePedido(lineas, totalCentavos, entrega) {
  const suma = lineas.reduce((total, linea) => total + linea.subtotalCentavos, 0)
  if (suma !== totalCentavos) {
    // Nunca debe pasar: el total y las líneas salen del mismo resumen (SC-004).
    throw new Error('El total del pedido no coincide con la suma de los subtotales.')
  }

  const detalle = lineas.map(
    (linea, i) =>
      `${i + 1}. ${linea.nombre} — Talla ${linea.talla} — Cantidad ${linea.cantidad} — Subtotal ${formatearPrecio(linea.subtotalCentavos)}`,
  )

  const referencias = recortar(entrega.referencias)
  const datosEntrega = [
    'Datos de entrega:',
    `Nombre: ${recortar(entrega.nombreCompleto)}`,
    `Teléfono: ${recortar(entrega.telefono)}`,
    `Dirección: ${recortar(entrega.direccion)}`,
    ...(referencias ? [`Referencias: ${referencias}`] : []),
  ]

  return [
    'Hola, Moda Local. Quiero hacer este pedido:',
    '',
    ...detalle,
    '',
    `Total: ${formatearPrecio(totalCentavos)} (no incluye envío)`,
    '',
    ...datosEntrega,
    '',
    LINEA_PAGO,
    AVISO_ENVIO,
  ].join('\n')
}

/**
 * Mensaje de consulta según PLANTILLA-CONSULTA (§3). El tramo "— Talla: {talla}" solo aparece si el
 * cliente eligió una talla (US5-2).
 * @param {{ nombre: string, precioCentavos: number, codigo: string }} prenda
 * @param {string} [talla] talla elegida; vacía o ausente se omite
 * @param {string} urlDetalle enlace al detalle, por ejemplo "https://tienda/prenda/VES-002"
 */
export function construirMensajeConsulta(prenda, talla, urlDetalle) {
  const tramos = [
    `Hola, Moda Local. Quiero consultar por esta prenda: ${prenda.nombre}`,
    formatearPrecio(prenda.precioCentavos),
    ...(recortar(talla) ? [`Talla: ${recortar(talla)}`] : []),
    `Código: ${prenda.codigo}`,
    urlDetalle,
  ]
  return tramos.join(' — ')
}
