// Inicio de sesión, alta mínima y cierre de sesión con la librería oficial (research.md D-08).
// Los errores del servicio de cuentas se traducen a mensajes en español sin términos técnicos
// (FR-020, FR-022, FR-036, FR-042, FR-049). Las funciones no lanzan errores: devuelven
// { sesion, error, tipoError } para que las pantallas conserven lo escrito en el formulario.
import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import { MSJ_DEMASIADOS_INTENTOS, MSJ_SIN_CONEXION } from '../utils/textosFijos.js'
import { obtenerSupabase } from './supabaseCliente.js'

export const MENSAJES_AUTH = Object.freeze({
  credencialesInvalidas: 'Correo o contraseña incorrectos',
  yaExiste: 'Ya existe una cuenta con este correo. Inicia sesión.',
  correoInvalido: 'Escribe un correo válido, por ejemplo ana@correo.com.',
  contrasenaDebil: 'La contraseña debe tener al menos 8 caracteres.',
  sinSesionTrasAlta: 'Tu cuenta se creó, pero no pudimos iniciar tu sesión. Inicia sesión para continuar.',
  generico: 'No pudimos completar la operación. Inténtalo de nuevo.',
})

/** Tipos de error que las pantallas pueden distinguir (por ejemplo, para ofrecer "Iniciar sesión"). */
export const TIPOS_ERROR = Object.freeze({
  credenciales: 'credenciales',
  yaExiste: 'ya-existe',
  demasiadosIntentos: 'demasiados-intentos',
  sinConexion: 'sin-conexion',
  datos: 'datos',
  otro: 'otro',
})

const esErrorDeRed = (error) =>
  isAuthRetryableFetchError(error) ||
  error?.status === 0 ||
  error?.name === 'TypeError' || // fetch sin conexión
  (typeof error?.status === 'number' && error.status >= 500) // servicio sin responder

function traducirError(error) {
  const codigo = error?.code
  if (codigo === 'over_request_rate_limit' || error?.status === 429) {
    return { error: MSJ_DEMASIADOS_INTENTOS, tipoError: TIPOS_ERROR.demasiadosIntentos }
  }
  if (esErrorDeRed(error)) return { error: MSJ_SIN_CONEXION, tipoError: TIPOS_ERROR.sinConexion }
  if (codigo === 'invalid_credentials') {
    return { error: MENSAJES_AUTH.credencialesInvalidas, tipoError: TIPOS_ERROR.credenciales }
  }
  // Servidores antiguos responden sin código, solo con el texto "User already registered".
  if (codigo === 'user_already_exists' || codigo === 'email_exists' || /already registered/i.test(error?.message ?? '')) {
    return { error: MENSAJES_AUTH.yaExiste, tipoError: TIPOS_ERROR.yaExiste }
  }
  if (codigo === 'email_address_invalid' || codigo === 'validation_failed') {
    return { error: MENSAJES_AUTH.correoInvalido, tipoError: TIPOS_ERROR.datos }
  }
  if (codigo === 'weak_password') return { error: MENSAJES_AUTH.contrasenaDebil, tipoError: TIPOS_ERROR.datos }
  return { error: MENSAJES_AUTH.generico, tipoError: TIPOS_ERROR.otro }
}

async function ejecutar(operacion) {
  try {
    const { data, error } = await operacion(obtenerSupabase().auth)
    if (error) return { sesion: null, ...traducirError(error) }
    return { sesion: data?.session ?? null, error: null, tipoError: null }
  } catch (error) {
    // Tienda sin configurar: obtenerSupabase() ya trae un mensaje en español.
    if (error instanceof Error && !esErrorDeRed(error) && error.message.startsWith('La tienda')) {
      return { sesion: null, error: error.message, tipoError: TIPOS_ERROR.otro }
    }
    return { sesion: null, ...traducirError(error) }
  }
}

export function iniciarSesion(correo, contrasena) {
  return ejecutar((auth) => auth.signInWithPassword({ email: correo.trim(), password: contrasena }))
}

/** Alta mínima: con "Confirm email" desactivado en Supabase, devuelve la sesión iniciada (FR-022). */
export async function crearCuenta(correo, contrasena) {
  const resultado = await ejecutar((auth) => auth.signUp({ email: correo.trim(), password: contrasena }))
  if (!resultado.error && !resultado.sesion) {
    // Pasa si en el panel quedó activa la confirmación de correo (ver quickstart.md).
    return { sesion: null, error: MENSAJES_AUTH.sinSesionTrasAlta, tipoError: TIPOS_ERROR.otro }
  }
  return resultado
}

/**
 * Comprueba que la sesión sigue vigente justo antes de enviar el pedido (FR-018, SC-007, Edge Cases
 * "Sesión vencida"). Si el token venció, la librería intenta renovarlo; si el servicio ya no acepta
 * la sesión, devuelve `sesion: null` y avisa a la tienda con SIGNED_OUT. `sinConexion` distingue un
 * fallo de red, para no pedir iniciar sesión cuando solo falta conexión.
 */
export async function obtenerSesionVigente() {
  try {
    const { data, error } = await obtenerSupabase().auth.getSession()
    if (error) return { sesion: null, sinConexion: esErrorDeRed(error) }
    return { sesion: data?.session ?? null, sinConexion: false }
  } catch (error) {
    return { sesion: null, sinConexion: esErrorDeRed(error) }
  }
}

/**
 * Cierra la sesión. Primero intenta revocarla en el servicio; si no hay conexión, la cierra al menos
 * en este dispositivo (con el alcance global, la librería la mantendría abierta sin conexión).
 */
export async function cerrarSesion() {
  try {
    const auth = obtenerSupabase().auth
    const { error } = await auth.signOut()
    if (error) await auth.signOut({ scope: 'local' })
  } catch {
    try {
      await obtenerSupabase().auth.signOut({ scope: 'local' })
    } catch {
      // Sin cliente configurado no hay sesión que cerrar.
    }
  }
}
