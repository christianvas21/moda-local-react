// Textos fijos de la spec (sección "Textos fijos"). Deben coincidir exactamente con ella:
// cualquier cambio aquí exige cambiar primero la spec (Principio V, CHK018).

export const AVISO_PAGO =
  'Pago solo en efectivo contra entrega. No aceptamos tarjetas ni pagos en línea.'

/** @param {string} totalFormateado total ya formateado, por ejemplo "$115.00" */
export const AVISO_PAGO_TOTAL = (totalFormateado) =>
  `Pagarás ${totalFormateado} en efectivo al recibir tu pedido.`

export const AVISO_ENVIO =
  'El costo de envío se coordina por WhatsApp y se paga en efectivo al recibir.'

export const LINEA_PAGO = 'Forma de pago: efectivo contra entrega'

export const MSJ_MAX_CANTIDAD = 'Máximo 10 unidades por prenda y talla.'

export const MSJ_CARRITO_LLENO = 'El carrito admite hasta 20 prendas distintas.'

export const MSJ_DEMASIADOS_INTENTOS =
  'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'

export const MSJ_SIN_CONEXION = 'No pudimos conectar. Revisa tu conexión e inténtalo de nuevo.'

export const MSJ_WHATSAPP_NO_DISPONIBLE = 'Por ahora no podemos recibir pedidos por WhatsApp.'

// --- CR-001: disponibilidad de la prenda ---

export const ETIQUETA_DISPONIBLE = 'Disponible'

/** Único texto para una prenda sin existencias en toda la tienda (reemplaza a "Agotada"). */
export const ETIQUETA_AGOTADO = 'Agotado'

export const MSJ_SIN_EXISTENCIAS = 'No hay existencias de esta prenda por ahora.'

export const MSJ_PEDIDO_CON_AGOTADOS =
  'Una o más prendas de tu pedido se agotaron. Quítalas del carrito para continuar.'

export const ADVERTENCIA_CONSULTA_AGOTADO =
  'Esta prenda está agotada. Puedes consultar por WhatsApp si volverá a estar disponible, pero por ahora no podemos venderla.'
