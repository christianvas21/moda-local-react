import { useEffect } from 'react'

// Título de la pestaña en español: "{título} — Moda Local" (contracts/rutas.md, FR-036).
export function useTituloPagina(titulo) {
  useEffect(() => {
    document.title = titulo ? `${titulo} — Moda Local` : 'Moda Local'
  }, [titulo])
}
