// Validaciones de formularios con mensajes en español (FR-022, FR-024, FR-036).
// Cada función devuelve el mensaje de error o '' si el valor es válido.

export const LARGO_MINIMO_CONTRASENA = 8

// Formato práctico: algo@algo.dominio, sin espacios. La validación final la hace el servicio de cuentas.
const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// data-model.md §2 "Datos de entrega.telefono": solo dígitos, espacios, guiones y `+` inicial; 7 a 15 dígitos.
const CARACTERES_TELEFONO = /^\+?[\d\s-]+$/
const DIGITOS_TELEFONO = { minimo: 7, maximo: 15 }

export function validarCorreo(correo) {
  const valor = (correo ?? '').trim()
  if (!valor) return 'Escribe tu correo.'
  if (!FORMATO_CORREO.test(valor)) return 'Escribe un correo válido, por ejemplo ana@correo.com.'
  return ''
}

/**
 * @param {string} contrasena
 * @param {{ exigirLargo?: boolean }} opciones al iniciar sesión solo se exige que no esté vacía,
 *   para no dar pistas sobre las reglas de la cuenta (FR-020); al crear cuenta, 8 o más (FR-022).
 */
export function validarContrasena(contrasena, { exigirLargo = true } = {}) {
  const valor = contrasena ?? ''
  if (!valor) return 'Escribe tu contraseña.'
  if (exigirLargo && valor.length < LARGO_MINIMO_CONTRASENA) {
    return `La contraseña debe tener al menos ${LARGO_MINIMO_CONTRASENA} caracteres.`
  }
  return ''
}

export function validarTelefono(telefono) {
  const valor = (telefono ?? '').trim()
  if (!valor) return 'Escribe tu teléfono.'
  const digitos = valor.replace(/\D/g, '').length
  if (
    !CARACTERES_TELEFONO.test(valor) ||
    digitos < DIGITOS_TELEFONO.minimo ||
    digitos > DIGITOS_TELEFONO.maximo
  ) {
    return 'El teléfono debe tener entre 7 y 15 dígitos. Puede empezar con + y llevar espacios o guiones.'
  }
  return ''
}

/**
 * Datos de entrega según data-model.md §2: `Datos de entrega.nombreCompleto`,
 * `Datos de entrega.telefono`, `Datos de entrega.direccion` (obligatorios, sin contar espacios de
 * los extremos; la dirección es texto libre, sin restringir zonas) y `Datos de entrega.referencias`
 * (opcional).
 * @returns {{ nombreCompleto?: string, telefono?: string, direccion?: string }} errores por campo; vacío si es válido
 */
export function validarDatosEntrega(datos) {
  const errores = {}
  if (!(datos?.nombreCompleto ?? '').trim()) errores.nombreCompleto = 'Escribe tu nombre completo.'
  const errorTelefono = validarTelefono(datos?.telefono)
  if (errorTelefono) errores.telefono = errorTelefono
  if (!(datos?.direccion ?? '').trim()) errores.direccion = 'Escribe la dirección de entrega.'
  return errores
}

export const sinErrores = (errores) => Object.keys(errores).length === 0
