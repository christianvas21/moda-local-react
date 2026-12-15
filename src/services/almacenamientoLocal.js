// Único módulo que toca el almacenamiento del navegador
// (contracts/almacenamiento-local.md, data-model.md §2).
// Lectura tolerante: datos corruptos o con otro formato se descartan y la tienda sigue funcionando.
// Si el navegador no permite guardar (modo privado estricto), se usa memoria durante la visita.

export const CLAVES = Object.freeze({
  carrito: 'moda-local:carrito:v1',
  pedidoPendiente: 'moda-local:pedido-pendiente:v1',
  datosEntrega: 'moda-local:entrega:v1',
})

const CANTIDAD_MINIMA = 1
const CANTIDAD_MAXIMA = 10
const MAXIMO_LINEAS = 20

// --- Acceso seguro al almacenamiento ---------------------------------------------------------

function crearAlmacenEnMemoria() {
  const datos = new Map()
  return {
    getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
    setItem: (clave, valor) => datos.set(clave, String(valor)),
    removeItem: (clave) => datos.delete(clave),
  }
}

const almacenes = {}

function obtenerAlmacen(tipo) {
  if (almacenes[tipo]) return almacenes[tipo]
  let almacen
  try {
    almacen = globalThis.window?.[tipo]
    const prueba = '__moda-local-prueba__'
    almacen.setItem(prueba, '1')
    almacen.removeItem(prueba)
  } catch {
    almacen = crearAlmacenEnMemoria()
  }
  almacenes[tipo] = almacen
  return almacen
}

function leerJson(tipo, clave) {
  try {
    const texto = obtenerAlmacen(tipo).getItem(clave)
    return texto === null ? null : JSON.parse(texto)
  } catch {
    return null
  }
}

function guardarJson(tipo, clave, valor) {
  try {
    obtenerAlmacen(tipo).setItem(clave, JSON.stringify(valor))
  } catch {
    // Almacenamiento lleno o bloqueado: se ignora; el estado sigue en memoria de React.
  }
}

function borrar(tipo, clave) {
  try {
    obtenerAlmacen(tipo).removeItem(clave)
  } catch {
    // Nada que hacer.
  }
}

const esTextoNoVacio = (valor) => typeof valor === 'string' && valor.trim() !== ''
const esObjeto = (valor) => valor !== null && typeof valor === 'object' && !Array.isArray(valor)

// --- Carrito (localStorage) --------------------------------------------------------------------

function esLineaValida(linea) {
  return (
    esObjeto(linea) &&
    esTextoNoVacio(linea.prendaId) &&
    esTextoNoVacio(linea.codigo) &&
    esTextoNoVacio(linea.talla) &&
    Number.isInteger(linea.cantidad) &&
    linea.cantidad >= CANTIDAD_MINIMA &&
    linea.cantidad <= CANTIDAD_MAXIMA &&
    Number.isInteger(linea.precioAlAgregarCentavos) &&
    linea.precioAlAgregarCentavos >= 0
  )
}

/** @returns {{ prendaId: string, codigo: string, talla: string, cantidad: number, precioAlAgregarCentavos: number }[]} */
export function leerCarrito() {
  const guardado = leerJson('localStorage', CLAVES.carrito)
  if (!esObjeto(guardado) || !Array.isArray(guardado.lineas)) return []
  return guardado.lineas
    .filter(esLineaValida)
    .slice(0, MAXIMO_LINEAS)
    .map(({ prendaId, codigo, talla, cantidad, precioAlAgregarCentavos }) => ({
      prendaId,
      codigo,
      talla,
      cantidad,
      precioAlAgregarCentavos,
    }))
}

export function guardarCarrito(lineas) {
  if (!Array.isArray(lineas) || lineas.length === 0) {
    borrar('localStorage', CLAVES.carrito)
    return
  }
  guardarJson('localStorage', CLAVES.carrito, { lineas })
}

export function borrarCarrito() {
  borrar('localStorage', CLAVES.carrito)
}

// --- Pedido pendiente (localStorage) ------------------------------------------------------------

/** @returns {{ abiertoEn: string } | null} */
export function leerPedidoPendiente() {
  const guardado = leerJson('localStorage', CLAVES.pedidoPendiente)
  if (!esObjeto(guardado) || !esTextoNoVacio(guardado.abiertoEn)) return null
  if (Number.isNaN(Date.parse(guardado.abiertoEn))) return null
  return { abiertoEn: guardado.abiertoEn }
}

export function guardarPedidoPendiente(abiertoEn = new Date().toISOString()) {
  guardarJson('localStorage', CLAVES.pedidoPendiente, { abiertoEn })
}

export function borrarPedidoPendiente() {
  borrar('localStorage', CLAVES.pedidoPendiente)
}

// --- Datos de entrega (sessionStorage) ----------------------------------------------------------

export const DATOS_ENTREGA_VACIOS = Object.freeze({
  nombreCompleto: '',
  telefono: '',
  direccion: '',
  referencias: '',
})

/** @returns {{ nombreCompleto: string, telefono: string, direccion: string, referencias: string }} */
export function leerDatosEntrega() {
  const guardado = leerJson('sessionStorage', CLAVES.datosEntrega)
  if (!esObjeto(guardado)) return { ...DATOS_ENTREGA_VACIOS }
  const datos = { ...DATOS_ENTREGA_VACIOS }
  for (const campo of Object.keys(DATOS_ENTREGA_VACIOS)) {
    if (typeof guardado[campo] === 'string') datos[campo] = guardado[campo]
  }
  return datos
}

export function guardarDatosEntrega(datos) {
  guardarJson('sessionStorage', CLAVES.datosEntrega, { ...DATOS_ENTREGA_VACIOS, ...datos })
}

export function borrarDatosEntrega() {
  borrar('sessionStorage', CLAVES.datosEntrega)
}
