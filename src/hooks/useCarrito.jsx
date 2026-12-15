import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { CLAVES, guardarCarrito, leerCarrito } from '../services/almacenamientoLocal.js'
import * as reglas from '../utils/carrito.js'

// Estado del carrito para toda la tienda (research.md D-10).
// - Se lee de localStorage al abrir (líneas inválidas descartadas, máximo 20) y se guarda en cada
//   cambio, así sobrevive al cierre del navegador (FR-013).
// - No depende de la sesión: iniciar o cerrar sesión no lo toca (FR-013, FR-015).
// - Si el carrito cambia en otra pestaña, esta pestaña se actualiza.

const CarritoContexto = createContext(null)

export function CarritoProvider({ children }) {
  const [lineas, setLineas] = useState(leerCarrito)
  const [ultimoAviso, setUltimoAviso] = useState(null)
  // Copia sincrónica del estado: `agregar` necesita devolver su resultado al instante.
  const lineasRef = useRef(lineas)
  const desdeOtraPestana = useRef(false)

  const actualizar = useCallback((nuevas) => {
    lineasRef.current = nuevas
    setLineas(nuevas)
  }, [])

  useEffect(() => {
    // Lo que llega de otra pestaña ya está guardado: no se vuelve a escribir.
    if (desdeOtraPestana.current) {
      desdeOtraPestana.current = false
      return
    }
    guardarCarrito(lineas)
  }, [lineas])

  useEffect(() => {
    const alCambiarAlmacen = (evento) => {
      if (evento.key !== CLAVES.carrito && evento.key !== null) return
      desdeOtraPestana.current = true
      actualizar(leerCarrito())
    }
    window.addEventListener('storage', alCambiarAlmacen)
    return () => window.removeEventListener('storage', alCambiarAlmacen)
  }, [actualizar])

  /** @returns {{ agregada: boolean, aviso: string | null }} */
  const agregar = useCallback(
    (item) => {
      const resultado = reglas.agregarLinea(lineasRef.current, item)
      if (resultado.lineas !== lineasRef.current) actualizar(resultado.lineas)
      setUltimoAviso(resultado.aviso)
      return { agregada: resultado.agregada, aviso: resultado.aviso }
    },
    [actualizar],
  )

  const cambiarCantidad = useCallback(
    (prendaId, talla, cantidad) => actualizar(reglas.cambiarCantidad(lineasRef.current, prendaId, talla, cantidad)),
    [actualizar],
  )

  const quitar = useCallback(
    (prendaId, talla) => actualizar(reglas.quitarLinea(lineasRef.current, prendaId, talla)),
    [actualizar],
  )

  const vaciar = useCallback(() => actualizar(reglas.vaciar()), [actualizar])
  const descartarAviso = useCallback(() => setUltimoAviso(null), [])

  const valor = useMemo(
    () => ({
      lineas,
      cantidadPrendas: reglas.contarPrendas(lineas),
      ultimoAviso,
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
      descartarAviso,
    }),
    [lineas, ultimoAviso, agregar, cambiarCantidad, quitar, vaciar, descartarAviso],
  )

  return <CarritoContexto.Provider value={valor}>{children}</CarritoContexto.Provider>
}

export function useCarrito() {
  const contexto = useContext(CarritoContexto)
  if (!contexto) throw new Error('useCarrito debe usarse dentro de <CarritoProvider>.')
  return contexto
}
