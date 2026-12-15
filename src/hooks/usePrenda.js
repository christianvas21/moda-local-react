import { useCallback, useEffect, useState } from 'react'
import { obtenerPrendaPorCodigo } from '../services/catalogoService.js'

// Detalle de una prenda por su código (FR-006).
// Estados: 'cargando' | 'error' | 'no-encontrada' (no existe o está inactiva, US1-9) | 'listo'.
export function usePrenda(codigo) {
  const [datos, setDatos] = useState({ estado: 'cargando', prenda: null, error: null })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let cancelado = false
    setDatos({ estado: 'cargando', prenda: null, error: null })

    obtenerPrendaPorCodigo(codigo)
      .then((prenda) => {
        if (cancelado) return
        setDatos(prenda ? { estado: 'listo', prenda, error: null } : { estado: 'no-encontrada', prenda: null, error: null })
      })
      .catch((error) => {
        if (!cancelado) setDatos({ estado: 'error', prenda: null, error: error.message })
      })

    return () => {
      cancelado = true
    }
  }, [codigo, intento])

  const reintentar = useCallback(() => setIntento((n) => n + 1), [])

  return { ...datos, reintentar }
}
