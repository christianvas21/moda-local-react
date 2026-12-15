import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Punto de entrada mínimo. Los estilos, el router y los proveedores se conectan en T021.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <h1>Moda Local</h1>
  </StrictMode>,
)
