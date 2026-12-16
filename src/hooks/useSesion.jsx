import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { cerrarSesion as cerrarSesionServicio, obtenerSesionVigente } from '../services/authService.js'
import { borrarDatosEntrega } from '../services/almacenamientoLocal.js'
import { obtenerSupabase, supabaseConfigurado } from '../services/supabaseCliente.js'

// Estado de la sesión del cliente para toda la tienda (research.md D-08).
// - La librería guarda y renueva la sesión sola; sobrevive al cierre del navegador (FR-048).
// - `cargando` es true hasta saber si hay sesión: la ruta protegida nunca muestra contenido antes (D-09).
// - Cerrar sesión borra los datos de entrega escritos y no toca el carrito (FR-013, FR-021).
// - Una sesión vencida NO borra los datos de entrega: el cliente vuelve a iniciar sesión y los
//   encuentra escritos (Edge Cases "Sesión vencida", FR-050). La librería avisa con el mismo evento
//   SIGNED_OUT en los dos casos, por eso el cierre explícito se avisa aparte a las otras pestañas.

const SesionContexto = createContext(null)

// Canal entre pestañas de la tienda para el cierre de sesión pulsado por el cliente (FR-021: los
// datos de entrega se borran en todo el dispositivo, y cada pestaña guarda los suyos).
const CANAL_SESION = 'moda-local:sesion'
const avisarCierreDeSesion = () => {
  if (typeof BroadcastChannel === 'undefined') return
  const canal = new BroadcastChannel(CANAL_SESION)
  canal.postMessage('cierre-de-sesion')
  canal.close()
}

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

    // También avisa de inicios y cierres en otras pestañas y de la sesión vencida. Sin sesión, la ruta
    // protegida pide iniciar sesión otra vez; los datos de entrega se conservan.
    const { data } = auth.onAuthStateChange((_evento, sesion) => {
      if (activo) setEstado({ sesion: sesion ?? null, cargando: false })
    })

    // El cliente cerró sesión en otra pestaña: se borran también los datos de entrega de esta.
    const canal = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(CANAL_SESION)
    if (canal) canal.onmessage = (evento) => { if (evento.data === 'cierre-de-sesion') borrarDatosEntrega() }

    return () => {
      activo = false
      data.subscription.unsubscribe()
      canal?.close()
    }
  }, [])

  const cerrarSesion = useCallback(async () => {
    borrarDatosEntrega()
    avisarCierreDeSesion()
    await cerrarSesionServicio()
    setEstado({ sesion: null, cargando: false })
  }, [])

  // Antes de enviar el pedido: si la sesión venció, se marca sin sesión para que la ruta protegida
  // pida iniciar sesión otra vez, conservando carrito y datos de entrega (Edge Cases, FR-050).
  const comprobarSesion = useCallback(async () => {
    const resultado = await obtenerSesionVigente()
    if (!resultado.sesion && !resultado.sinConexion) setEstado({ sesion: null, cargando: false })
    return resultado
  }, [])

  const valor = useMemo(
    () => ({
      sesion: estado.sesion,
      correo: estado.sesion?.user?.email ?? null,
      cargando: estado.cargando,
      cerrarSesion,
      comprobarSesion,
    }),
    [estado, cerrarSesion, comprobarSesion],
  )

  return <SesionContexto.Provider value={valor}>{children}</SesionContexto.Provider>
}

export function useSesion() {
  const contexto = useContext(SesionContexto)
  if (!contexto) throw new Error('useSesion debe usarse dentro de <SesionProvider>.')
  return contexto
}
