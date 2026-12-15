// Única lectura de las variables de entorno de la tienda (research.md D-15, Principio IV).
// Las tres son públicas: Vite las incluye en el código del navegador. Nunca poner aquí llaves secretas.

const variables = import.meta.env

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '')

export const configuracion = Object.freeze({
  supabaseUrl: texto(variables.VITE_SUPABASE_URL),
  supabaseLlavePublica: texto(variables.VITE_SUPABASE_LLAVE_PUBLICA),
  whatsappTienda: texto(variables.VITE_WHATSAPP_TIENDA),
})

const NOMBRES = {
  supabaseUrl: 'VITE_SUPABASE_URL',
  supabaseLlavePublica: 'VITE_SUPABASE_LLAVE_PUBLICA',
  whatsappTienda: 'VITE_WHATSAPP_TIENDA',
}

export const variablesFaltantes = Object.keys(NOMBRES)
  .filter((clave) => !configuracion[clave])
  .map((clave) => NOMBRES[clave])

// Aviso solo para quien desarrolla; el cliente nunca ve este mensaje.
if (variables.DEV && variablesFaltantes.length > 0) {
  console.warn(
    `[Moda Local] Faltan variables de entorno: ${variablesFaltantes.join(', ')}. ` +
      'Copia .env.example como .env y complétalo (ver quickstart.md).',
  )
}
