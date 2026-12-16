// Lectura del catálogo con la librería oficial (contracts/base-de-datos.md §3).
// Las consultas NO filtran por "activa": lo hace la política RLS. Una prenda inactiva se comporta
// igual que una inexistente (US1-9).
import { estaAgotada } from '../utils/disponibilidad.js'
import { aCentavos } from '../utils/formatoPrecio.js'
import { MSJ_SIN_CONEXION } from '../utils/textosFijos.js'
import { obtenerSupabase } from './supabaseCliente.js'

const ERROR_CATALOGO = 'No pudimos cargar el catálogo. Revisa tu conexión e inténtalo de nuevo.'
const ERROR_PRENDA = 'No pudimos cargar la prenda. Revisa tu conexión e inténtalo de nuevo.'
const ERROR_VERIFICACION = MSJ_SIN_CONEXION // texto fijo de la spec, sin copiarlo (Principio V)
const TIEMPO_MAXIMO_VERIFICACION_MS = 8000 // contracts/base-de-datos.md §3 (CR-001)
const FORMATO_CODIGO = /^[A-Z]{3}-[0-9]{3}$/ // data-model.md prendas.codigo

const COLUMNAS_PRENDA =
  'id, codigo, nombre, precio, foto_url, categoria_id, creada_en, disponible, tallas_prenda(talla, disponible, orden)'

/** Convierte una fila de la base al formato que usa la tienda (precios en centavos). */
function aPrenda(fila) {
  const tallas = [...(fila.tallas_prenda ?? [])]
    .sort((a, b) => a.orden - b.orden)
    .map(({ talla, disponible, orden }) => ({ talla, disponible, orden }))
  const fotoUrl = typeof fila.foto_url === 'string' && fila.foto_url.trim() ? fila.foto_url.trim() : null

  const prenda = {
    id: fila.id,
    codigo: fila.codigo,
    nombre: fila.nombre,
    descripcion: fila.descripcion ?? '',
    precioCentavos: aCentavos(fila.precio),
    fotoUrl,
    categoriaId: fila.categoria_id,
    creadaEn: fila.creada_en,
    tallas,
    // data-model.md prendas.disponible: false = marcada "Agotado" por el dueño (CR-001)
    disponible: fila.disponible !== false,
  }
  // Regla combinada de FR-051: "Agotado" si el dueño la marcó o si no tiene tallas disponibles
  prenda.agotada = estaAgotada(prenda)
  return prenda
}

function errorAmigable(mensaje, causa) {
  const error = new Error(mensaje)
  error.cause = causa
  return error
}

/** Categorías en su orden de aparición (FR-002). */
export async function obtenerCategorias() {
  let respuesta
  try {
    respuesta = await obtenerSupabase()
      .from('categorias')
      .select('id, nombre, slug, orden')
      .order('orden', { ascending: true })
  } catch (causa) {
    throw errorAmigable(ERROR_CATALOGO, causa)
  }
  if (respuesta.error) throw errorAmigable(ERROR_CATALOGO, respuesta.error)
  return respuesta.data
}

/** Prendas activas, de la más reciente a la más antigua (FR-001). */
export async function obtenerCatalogo() {
  let respuesta
  try {
    respuesta = await obtenerSupabase()
      .from('prendas')
      .select(COLUMNAS_PRENDA)
      .order('creada_en', { ascending: false })
  } catch (causa) {
    throw errorAmigable(ERROR_CATALOGO, causa)
  }
  if (respuesta.error) throw errorAmigable(ERROR_CATALOGO, respuesta.error)
  return respuesta.data.map(aPrenda)
}

/**
 * Detalle de una prenda por su código. Devuelve null si no existe o está inactiva.
 * @param {string} codigo por ejemplo "CAM-001"
 */
export async function obtenerPrendaPorCodigo(codigo) {
  const codigoNormalizado = typeof codigo === 'string' ? codigo.trim().toUpperCase() : ''
  if (!FORMATO_CODIGO.test(codigoNormalizado)) return null

  let respuesta
  try {
    respuesta = await obtenerSupabase()
      .from('prendas')
      .select(`${COLUMNAS_PRENDA}, descripcion`)
      .eq('codigo', codigoNormalizado)
      .maybeSingle()
  } catch (causa) {
    throw errorAmigable(ERROR_PRENDA, causa)
  }
  if (respuesta.error) throw errorAmigable(ERROR_PRENDA, respuesta.error)
  return respuesta.data ? aPrenda(respuesta.data) : null
}

/**
 * Comprobación de disponibilidad al pulsar "Enviar pedido por WhatsApp" (FR-057, research.md D-22).
 * Lee solo las prendas del pedido, con la misma política de lectura que el catálogo: una prenda
 * inactiva o borrada no vuelve y la pantalla la trata como no disponible. Si la consulta falla o
 * tarda más de 8 s, lanza un error con MSJ-SIN-CONEXIÓN.
 * @param {string[]} prendaIds
 * @returns {Promise<object[]>} prendas vigentes en el formato de la tienda
 */
export async function verificarDisponibilidad(prendaIds) {
  const ids = [...new Set(prendaIds)]
  if (ids.length === 0) return []

  const control = new AbortController()
  const temporizador = setTimeout(() => control.abort(), TIEMPO_MAXIMO_VERIFICACION_MS)
  let respuesta
  try {
    respuesta = await obtenerSupabase()
      .from('prendas')
      .select(COLUMNAS_PRENDA)
      .in('id', ids)
      // El cliente espera con el botón pulsado: sin reintentos automáticos, avisa enseguida y puede
      // volver a pulsar (MSJ-SIN-CONEXIÓN); el tiempo máximo cubre una red lenta.
      .retry(false)
      .abortSignal(control.signal)
  } catch (causa) {
    throw errorAmigable(ERROR_VERIFICACION, causa)
  } finally {
    clearTimeout(temporizador)
  }
  if (respuesta.error) throw errorAmigable(ERROR_VERIFICACION, respuesta.error)
  return respuesta.data.map(aPrenda)
}
