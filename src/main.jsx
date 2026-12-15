import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'
import { CarritoProvider } from './hooks/useCarrito.jsx'
import { SesionProvider } from './hooks/useSesion.jsx'
import './index.css'

// Punto de entrada: router, sesión del cliente y carrito (independientes entre sí, FR-013).
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <SesionProvider>
        <CarritoProvider>
          <App />
        </CarritoProvider>
      </SesionProvider>
    </BrowserRouter>
  </StrictMode>,
)
