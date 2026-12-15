import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { cerrarSesion as cerrarSesionServicio } from '../services/authService.js'
import { borrarDatosEntrega } from '../services/almacenamientoLocal.js'
import { obtenerSupabase, supabaseConfigurado } from '../services/supabaseCliente.js'

// Estado de la sesión del cliente para toda la tienda (research.md D-08).
// - La librería guarda y renueva la sesión sola; sobrevive al cierre del navegador (FR-048).
// - `cargando` es true hasta saber si hay sesión: la ruta protegida nunca muestra contenido antes (D-09).
// - Cerrar sesión borra los datos de entrega escritos y no toca el carrito (FR-013, FR-021).

const SesionContexto = createContext(null)

export function SesionProvider({ children }) {
  const [estado, setEstado] = useState({ sesion: null, cargando: supabaseConfigurado })

  useEffect(() => {
    if (!supabaseConfigurado) return undefined
    const auth = obtenerSupabase().auth
    let activo = true

    auth
      .getSession()
      .then(({ data }) => {
        if (activo) setEstado({ sesion: data.session ?? null, cargando: false })
      })
      .catch(() => {
        if (activo) setEstado({ sesion: null, cargando: false })
      })

    // También avisa de inicios y cierres en otras pestañas y de la sesión vencida.
    const { data } = auth.onAuthStateChange((evento, sesion) => {
      if (!activo) return
      if (evento === 'SIGNED_OUT') borrarDatosEntrega()
      setEstado({ sesion: sesion ?? null, cargando: false })
    })

    return () => {
      activo = false
      data.subscription.unsubscribe()
    }
  }, [])

  const cerrarSesion = useCallback(async () => {
    borrarDatosEntrega()
    await cerrarSesionServicio()
    setEstado({ sesion: null, cargando: false })
  }, [])

  const valor = useMemo(
    () => ({
      sesion: estado.sesion,
      correo: estado.sesion?.user?.email ?? null,
      cargando: estado.cargando,
      cerrarSesion,
    }),
    [estado, cerrarSesion],
  )

  return <SesionContexto.Provider value={valor}>{children}</SesionContexto.Provider>
}

export function useSesion() {
  const contexto = useContext(SesionContexto)
  if (!contexto) throw new Error('useSesion debe usarse dentro de <SesionProvider>.')
  return contexto
}
