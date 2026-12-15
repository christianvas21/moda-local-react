// Única función de formato de precios de la tienda (Principio V, FR-007, research.md D-11).
// Todos los cálculos de dinero se hacen en centavos enteros para que el total del carrito y el del
// mensaje de WhatsApp coincidan siempre (SC-004).

const formatoDolares = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

/**
 * Convierte un precio en dólares (número o texto numérico de la base de datos) a centavos enteros.
 * @param {number|string} precio por ejemplo 42.5 o "1250.00"
 * @returns {number} centavos, por ejemplo 4250
 */
export function aCentavos(precio) {
  const valor = typeof precio === 'string' ? Number(precio) : precio
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw new TypeError(`Precio inválido: ${precio}`)
  }
  return Math.round(valor * 100)
}

/**
 * Da formato de dólares estadounidenses: 125000 → "$1,250.00".
 * @param {number} centavos entero
 * @returns {string}
 */
export function formatearPrecio(centavos) {
  if (!Number.isInteger(centavos)) {
    throw new TypeError(`Se esperaban centavos enteros: ${centavos}`)
  }
  return formatoDolares.format(centavos / 100)
}
