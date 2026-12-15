import { lineaDisponible } from './disponibilidad.js'
import { MSJ_CARRITO_LLENO, MSJ_MAX_CANTIDAD } from './textosFijos.js'

// Lógica pura del carrito (data-model.md §2 "Línea del carrito", research.md D-10 y D-11).
// Ninguna función modifica la lista recibida: todas devuelven una lista nueva.
// Una línea es { prendaId, codigo, talla, cantidad, precioAlAgregarCentavos }; (prendaId, talla) es
// único (FR-010). Cantidad de 1 a 10 por línea y como máximo 20 líneas (FR-011).
// Nombre, foto, precio vigente y disponibilidad se toman del catálogo al calcular el resumen (FR-014).

export const CANTIDAD_MINIMA = 1
export const CANTIDAD_MAXIMA = 10
export const MAXIMO_LINEAS = 20

const mismaLinea = (linea, prendaId, talla) => linea.prendaId === prendaId && linea.talla === talla

const limitarCantidad = (cantidad) =>
  Math.min(CANTIDAD_MAXIMA, Math.max(CANTIDAD_MINIMA, Math.trunc(Number(cantidad)) || CANTIDAD_MINIMA))

/**
 * Agrega una prenda en una talla. Si ya existe la línea, suma con tope 10 (MSJ-MAX-CANTIDAD).
 * Una línea nueva por encima de 20 no se agrega (MSJ-CARRITO-LLENO).
 * @param {object[]} lineas
 * @param {{ prendaId: string, codigo: string, talla: string, cantidad: number, precioCentavos: number }} item
 * @returns {{ lineas: object[], agregada: boolean, aviso: string | null }}
 */
export function agregarLinea(lineas, { prendaId, codigo, talla, cantidad, precioCentavos }) {
  const pedida = limitarCantidad(cantidad)
  const existente = lineas.find((linea) => mismaLinea(linea, prendaId, talla))

  if (existente) {
    const suma = existente.cantidad + pedida
    const nueva = Math.min(suma, CANTIDAD_MAXIMA)
    return {
      // Al volver a agregar, el cliente ya vio el precio vigente: se actualiza la referencia.
      lineas: lineas.map((linea) =>
        linea === existente ? { ...linea, cantidad: nueva, precioAlAgregarCentavos: precioCentavos } : linea,
      ),
      agregada: nueva > existente.cantidad,
      aviso: suma > CANTIDAD_MAXIMA ? MSJ_MAX_CANTIDAD : null,
    }
  }

  if (lineas.length >= MAXIMO_LINEAS) {
    return { lineas, agregada: false, aviso: MSJ_CARRITO_LLENO }
  }

  return {
    lineas: [...lineas, { prendaId, codigo, talla, cantidad: pedida, precioAlAgregarCentavos: precioCentavos }],
    agregada: true,
    aviso: null,
  }
}

/** Cambia la cantidad de una línea; siempre queda entre 1 y 10. */
export function cambiarCantidad(lineas, prendaId, talla, cantidad) {
  const nueva = limitarCantidad(cantidad)
  return lineas.map((linea) => (mismaLinea(linea, prendaId, talla) ? { ...linea, cantidad: nueva } : linea))
}

/** Quita una línea del carrito. */
export function quitarLinea(lineas, prendaId, talla) {
  return lineas.filter((linea) => !mismaLinea(linea, prendaId, talla))
}

/** Carrito vacío. */
export function vaciar() {
  return []
}

/** Cantidad total de prendas (suma de cantidades), para el indicador del encabezado (FR-016). */
export function contarPrendas(lineas) {
  return lineas.reduce((total, linea) => total + linea.cantidad, 0)
}

/**
 * Cruza las líneas con el catálogo vigente (solo prendas activas).
 * - "No disponible": la prenda ya no está activa, está "Agotado" (CR-001) o la talla ya no está
 *   disponible; sin subtotal y fuera del total (FR-014, FR-055, Edge Cases).
 * - Cambio de precio: precio vigente distinto del que tenía al agregarse.
 * - Subtotales y total en centavos enteros (D-11).
 * @param {object[]} lineas
 * @param {object[]} catalogo prendas de catalogoService.obtenerCatalogo()
 */
export function calcularResumen(lineas, catalogo) {
  const prendasPorId = new Map(catalogo.map((prenda) => [prenda.id, prenda]))

  const detalle = lineas.map((linea) => {
    const prenda = prendasPorId.get(linea.prendaId) ?? null
    const disponible = lineaDisponible(linea, prenda)
    const precioUnitarioCentavos = prenda ? prenda.precioCentavos : null

    return {
      ...linea,
      prenda,
      disponible,
      precioUnitarioCentavos,
      subtotalCentavos: disponible ? precioUnitarioCentavos * linea.cantidad : null,
      precioCambio:
        disponible && precioUnitarioCentavos !== linea.precioAlAgregarCentavos
          ? { antesCentavos: linea.precioAlAgregarCentavos, ahoraCentavos: precioUnitarioCentavos }
          : null,
    }
  })

  const disponibles = detalle.filter((linea) => linea.disponible)

  return {
    lineas: detalle,
    totalCentavos: disponibles.reduce((total, linea) => total + linea.subtotalCentavos, 0),
    cantidadPrendas: contarPrendas(disponibles),
    hayNoDisponibles: detalle.length !== disponibles.length,
    vacio: detalle.length === 0,
  }
}
