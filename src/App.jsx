import { Route, Routes } from 'react-router'
import RutaProtegida from './components/auth/RutaProtegida.jsx'
import DisenoPrincipal from './components/layout/DisenoPrincipal.jsx'
import CarritoPage from './pages/CarritoPage.jsx'
import CatalogoPage from './pages/CatalogoPage.jsx'
import CrearCuentaPage from './pages/CrearCuentaPage.jsx'
import DetallePrendaPage from './pages/DetallePrendaPage.jsx'
import FinalizarCompraPage from './pages/FinalizarCompraPage.jsx'
import IniciarSesionPage from './pages/IniciarSesionPage.jsx'
import NoEncontradaPage from './pages/NoEncontradaPage.jsx'

// Rutas de la tienda (contracts/rutas.md). Solo finalizar compra exige sesión (FR-017).

export default function App() {
  return (
    <Routes>
      <Route element={<DisenoPrincipal />}>
        <Route index element={<CatalogoPage />} />
        <Route path="prenda/:codigo" element={<DetallePrendaPage />} />
        <Route path="carrito" element={<CarritoPage />} />
        <Route path="iniciar-sesion" element={<IniciarSesionPage />} />
        <Route path="crear-cuenta" element={<CrearCuentaPage />} />
        <Route
          path="finalizar-compra"
          element={
            <RutaProtegida>
              <FinalizarCompraPage />
            </RutaProtegida>
          }
        />
        <Route path="*" element={<NoEncontradaPage />} />
      </Route>
    </Routes>
  )
}
