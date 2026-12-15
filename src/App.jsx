import { Route, Routes } from 'react-router'
import DisenoPrincipal from './components/layout/DisenoPrincipal.jsx'
import CarritoPage from './pages/CarritoPage.jsx'
import CatalogoPage from './pages/CatalogoPage.jsx'
import DetallePrendaPage from './pages/DetallePrendaPage.jsx'
import NoEncontradaPage from './pages/NoEncontradaPage.jsx'
import { useTituloPagina } from './hooks/useTituloPagina.js'

// Rutas de la tienda (contracts/rutas.md).

// Provisional: cada página se reemplaza por la real en su historia (T067).
function PaginaProvisional({ titulo }) {
  useTituloPagina(titulo)
  return (
    <section className="py-12 text-center">
      <h1 className="text-3xl font-semibold">{titulo}</h1>
      <p className="mt-2 text-tinta-suave">Esta pantalla está en construcción.</p>
    </section>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<DisenoPrincipal />}>
        <Route index element={<CatalogoPage />} />
        <Route path="prenda/:codigo" element={<DetallePrendaPage />} />
        <Route path="carrito" element={<CarritoPage />} />
        <Route path="iniciar-sesion" element={<PaginaProvisional titulo="Iniciar sesión" />} />
        <Route path="crear-cuenta" element={<PaginaProvisional titulo="Crear cuenta" />} />
        <Route path="finalizar-compra" element={<PaginaProvisional titulo="Finalizar compra" />} />
        <Route path="*" element={<NoEncontradaPage />} />
      </Route>
    </Routes>
  )
}
