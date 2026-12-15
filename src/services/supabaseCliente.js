// Cliente único de Supabase con la librería oficial (research.md D-04, Principio III).
// Solo se usa la llave pública; la llave secreta nunca entra al frontend (Principio IV).
import { createClient } from '@supabase/supabase-js'
import { configuracion } from './configuracion.js'

export const supabaseConfigurado = Boolean(
  configuracion.supabaseUrl && configuracion.supabaseLlavePublica,
)

// Sin configuración no se crea el cliente (createClient fallaría y rompería toda la tienda).
// Los servicios usan obtenerSupabase() y muestran un error en español si falta.
const cliente = supabaseConfigurado
  ? createClient(configuracion.supabaseUrl, configuracion.supabaseLlavePublica, {
      auth: {
        persistSession: true, // la sesión sobrevive al cierre del navegador (FR-048)
        autoRefreshToken: true,
        detectSessionInUrl: false, // no hay enlaces mágicos ni proveedores externos
      },
    })
  : null

export function obtenerSupabase() {
  if (!cliente) {
    throw new Error('La tienda no está configurada correctamente. Inténtalo más tarde.')
  }
  return cliente
}
