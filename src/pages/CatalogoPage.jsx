import Buscador from '../components/catalogo/Buscador.jsx'
import FiltroCategorias from '../components/catalogo/FiltroCategorias.jsx'
import GrillaPrendas from '../components/catalogo/GrillaPrendas.jsx'
import { useCatalogo } from '../hooks/useCatalogo.js'
import { useTituloPagina } from '../hooks/useTituloPagina.js'

// Catálogo (ruta "/"): US1-1 a US1-4, US1-6 a US1-8, US1-10.
export default function CatalogoPage() {
  useTituloPagina('Catálogo')
  const catalogo = useCatalogo()

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold sm:text-4xl">
          {catalogo.categoriaActiva ? catalogo.categoriaActiva.nombre : 'Catálogo'}
        </h1>
        <p className="text-tinta-suave">Camisas, pantalones, vestidos, chaquetas y zapatos.</p>
      </header>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="md:order-2 md:w-80">
          <Buscador
            valor={catalogo.busqueda}
            onCambiar={catalogo.cambiarBusqueda}
            onLimpiar={catalogo.limpiarBusqueda}
          />
        </div>
        {catalogo.categorias.length > 0 && (
          <div className="min-w-0 md:order-1">
            <FiltroCategorias
              categorias={catalogo.categorias}
              slugActivo={catalogo.categoriaActiva?.slug ?? ''}
              onElegir={catalogo.elegirCategoria}
            />
          </div>
        )}
      </div>

      <GrillaPrendas
        estado={catalogo.estado}
        prendas={catalogo.prendasFiltradas}
        busqueda={catalogo.busqueda}
        categoriaActiva={catalogo.categoriaActiva}
        onReintentar={catalogo.reintentar}
        onLimpiarBusqueda={catalogo.limpiarBusqueda}
        onVerTodas={() => catalogo.elegirCategoria('')}
      />
    </div>
  )
}
