// Disponibilidad de una prenda (CR-001, research.md D-21). Una sola definición de "Agotado" para el
// catálogo, el detalle, el carrito y el envío del pedido, así las pantallas nunca se contradicen.
// Funciones puras: reciben la prenda en el formato de la tienda ({ disponible, tallas: [...] }).

/**
 * Regla combinada de FR-051 (data-model.md §1): la prenda es "Agotado" si el dueño la marcó así
 * (`disponible === false`) o si ninguna de sus tallas está disponible. Una prenda sin el dato se
 * trata como "Disponible", igual que el valor por defecto de la columna. `null` (prenda inactiva o
 * borrada) cuenta como no disponible.
 */
export function estaAgotada(prenda) {
  if (!prenda) return true
  if (prenda.disponible === false) return true
  return !(prenda.tallas ?? []).some((t) => t.disponible)
}

/** Tallas que el cliente puede elegir: ninguna si la prenda está agotada (FR-051, FR-006). */
export function tallasElegibles(prenda) {
  if (estaAgotada(prenda)) return []
  return prenda.tallas.filter((t) => t.disponible)
}

/**
 * ¿La línea del carrito se puede pedir? No, si la prenda no llegó del catálogo (inactiva o borrada),
 * está "Agotado" o su talla ya no existe o no está disponible (FR-014, FR-055).
 */
export function lineaDisponible(linea, prenda) {
  if (estaAgotada(prenda)) return false
  return prenda.tallas.some((t) => t.talla === linea.talla && t.disponible)
}
