import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { obtenerCatalogo, obtenerCategorias } from '../services/catalogoService.js'
import { normalizarTexto } from '../utils/normalizarTexto.js'

// Carga el catálogo una vez y filtra en el navegador (research.md D-12):
// - categoría y búsqueda viven en la URL (?categoria=slug&q=texto) para poder volver atrás y compartir;
// - la búsqueda se aplica mientras se escribe, sin mínimo de caracteres, sin acentos ni mayúsculas (FR-004);
// - con el buscador vacío se ven todas las prendas de la categoría elegida.

export function useCatalogo() {
  const [datos, setDatos] = useState({ estado: 'cargando', categorias: [], prendas: [], error: null })
  const [intento, setIntento] = useState(0)
  const [parametros, setParametros] = useSearchParams()

  useEffect(() => {
    let cancelado = false
    setDatos((anterior) => ({ ...anterior, estado: 'cargando', error: null }))

    Promise.all([obtenerCategorias(), obtenerCatalogo()])
      .then(([categorias, prendas]) => {
        if (!cancelado) setDatos({ estado: 'listo', categorias, prendas, error: null })
      })
      .catch((error) => {
        if (!cancelado) setDatos((anterior) => ({ ...anterior, estado: 'error', error: error.message }))
      })

    return () => {
      cancelado = true
    }
  }, [intento])

  const slugCategoria = parametros.get('categoria') ?? ''
  const busqueda = parametros.get('q') ?? ''

  // Un slug desconocido en la URL equivale a "Todas"
  const categoriaActiva = datos.categorias.find((c) => c.slug === slugCategoria) ?? null

  const nombresNormalizados = useMemo(
    () => new Map(datos.prendas.map((p) => [p.id, normalizarTexto(p.nombre)])),
    [datos.prendas],
  )

  const prendasFiltradas = useMemo(() => {
    const texto = normalizarTexto(busqueda)
    return datos.prendas.filter(
      (prenda) =>
        (!categoriaActiva || prenda.categoriaId === categoriaActiva.id) &&
        (!texto || nombresNormalizados.get(prenda.id).includes(texto)),
    )
  }, [datos.prendas, categoriaActiva, busqueda, nombresNormalizados])

  const cambiarParametro = useCallback(
    (nombre, valor, reemplazar) => {
      setParametros(
        (anteriores) => {
          const nuevos = new URLSearchParams(anteriores)
          if (valor) nuevos.set(nombre, valor)
          else nuevos.delete(nombre)
          return nuevos
        },
        { replace: reemplazar },
      )
    },
    [setParametros],
  )

  // Elegir categoría crea una entrada en el historial; escribir en el buscador no.
  const elegirCategoria = useCallback((slug) => cambiarParametro('categoria', slug, false), [cambiarParametro])
  const cambiarBusqueda = useCallback((texto) => cambiarParametro('q', texto, true), [cambiarParametro])
  const limpiarBusqueda = useCallback(() => cambiarParametro('q', '', true), [cambiarParametro])
  const reintentar = useCallback(() => setIntento((n) => n + 1), [])

  // CR-001 (FR-056, FR-057): aplica en memoria lo que devolvió la comprobación de disponibilidad.
  // Las prendas comprobadas se reemplazan por su versión vigente y las que no volvieron (inactivas o
  // borradas) se quitan, así el resumen las marca "No disponible" sin recargar la página.
  const actualizarPrendas = useCallback((idsComprobados, vigentes) => {
    const comprobados = new Set(idsComprobados)
    const porId = new Map(vigentes.map((prenda) => [prenda.id, prenda]))
    setDatos((anterior) => ({
      ...anterior,
      prendas: anterior.prendas
        .filter((prenda) => !comprobados.has(prenda.id) || porId.has(prenda.id))
        .map((prenda) => porId.get(prenda.id) ?? prenda),
    }))
  }, [])

  return {
    estado: datos.estado, // 'cargando' | 'error' | 'listo'
    error: datos.error,
    categorias: datos.categorias,
    prendas: datos.prendas,
    prendasFiltradas,
    categoriaActiva,
    busqueda,
    elegirCategoria,
    cambiarBusqueda,
    limpiarBusqueda,
    reintentar,
    actualizarPrendas,
  }
}
