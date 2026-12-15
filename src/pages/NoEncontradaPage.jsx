import EstadoMensaje from '../components/ui/EstadoMensaje.jsx'
import { useTituloPagina } from '../hooks/useTituloPagina.js'

// Ruta "*": cualquier dirección que no existe (contracts/rutas.md).
export default function NoEncontradaPage() {
  useTituloPagina('Página no encontrada')

  return (
    <EstadoMensaje
      tipo="error"
      titulo="Página no encontrada"
      texto="La dirección que abriste no existe o cambió."
      accion={{ etiqueta: 'Volver al catálogo', to: '/' }}
    />
  )
}
