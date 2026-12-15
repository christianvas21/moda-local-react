// Ruta a la que se vuelve tras iniciar sesión o crear cuenta (contracts/rutas.md, "Reglas"; FR-019).
// Solo se aceptan rutas internas: empiezan con "/" y no con "//" (ni "/\", que algunos navegadores
// tratan como "//"). Cualquier otro valor se reemplaza por "/" para evitar redirecciones a otros sitios.

export function rutaDeVuelta(valor) {
  if (typeof valor !== 'string') return '/'
  if (!valor.startsWith('/') || valor.startsWith('//') || valor.startsWith('/\\')) return '/'
  return valor
}
