import EstadoMensaje from '../ui/EstadoMensaje.jsx'
import TarjetaPrenda from './TarjetaPrenda.jsx'
import TarjetaPrendaEsqueleto from './TarjetaPrendaEsqueleto.jsx'

// Grilla del catálogo, celular primero: 2 columnas en 360 px, 3 en tableta y 4 en escritorio.
// Muestra siluetas al cargar y estados de vacío/error con acción (FR-038, Edge Cases).

const CLASES_GRILLA = 'grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6'
const CANTIDAD_SILUETAS = 8

export default function GrillaPrendas({
  estado,
  prendas,
  busqueda,
  categoriaActiva,
  onReintentar,
  onLimpiarBusqueda,
  onVerTodas,
}) {
  if (estado === 'cargando') {
    return (
      <div aria-busy="true">
        <p className="sr-only" role="status">
          Cargando prendas…
        </p>
        <div className={CLASES_GRILLA}>
          {Array.from({ length: CANTIDAD_SILUETAS }, (_, i) => (
            <TarjetaPrendaEsqueleto key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (estado === 'error') {
    return (
      <EstadoMensaje
        tipo="error"
        titulo="No pudimos cargar el catálogo"
        texto="Revisa tu conexión a internet e inténtalo de nuevo."
        accion={{ etiqueta: 'Reintentar', onClick: onReintentar }}
      />
    )
  }

  if (prendas.length === 0) {
    if (busqueda) {
      return (
        <EstadoMensaje
          titulo="No hay prendas que coincidan"
          texto={`No encontramos prendas con "${busqueda}"${categoriaActiva ? ` en ${categoriaActiva.nombre}` : ''}. Prueba con otra palabra.`}
          accion={{ etiqueta: 'Limpiar búsqueda', onClick: onLimpiarBusqueda }}
        />
      )
    }
    if (categoriaActiva) {
      return (
        <EstadoMensaje
          titulo="No hay prendas en esta categoría por ahora"
          texto="Pronto tendremos novedades. Mientras tanto, mira el resto del catálogo."
          accion={{ etiqueta: 'Ver todas', onClick: onVerTodas }}
        />
      )
    }
    return (
      <EstadoMensaje
        titulo="Todavía no hay prendas en la tienda"
        texto="Vuelve pronto para ver las novedades."
        accion={{ etiqueta: 'Reintentar', onClick: onReintentar }}
      />
    )
  }

  return (
    <>
      <p className="sr-only" role="status">
        {prendas.length === 1 ? '1 prenda' : `${prendas.length} prendas`}
      </p>
      <ul className={CLASES_GRILLA}>
        {prendas.map((prenda, indice) => (
          <li key={prenda.id}>
            <TarjetaPrenda prenda={prenda} prioritaria={indice < 4} />
          </li>
        ))}
      </ul>
    </>
  )
}
