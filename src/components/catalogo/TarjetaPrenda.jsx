import { Link } from 'react-router'
import { formatearPrecio } from '../../utils/formatoPrecio.js'
import EtiquetaDisponibilidad from '../prenda/EtiquetaDisponibilidad.jsx'
import ImagenPrenda from '../prenda/ImagenPrenda.jsx'

// Tarjeta del catálogo: foto, nombre y precio (FR-005) y su disponibilidad (CR-001, FR-052).
// La etiqueta va dentro del enlace y después del precio, para que el lector de pantalla lea
// nombre, precio y disponibilidad en ese orden (FR-059). Las prendas "Agotado" siguen en el
// catálogo, la búsqueda y el filtro, en el orden de FR-001.
export default function TarjetaPrenda({ prenda, prioritaria = false }) {
  return (
    <article className="group">
      <Link to={`/prenda/${prenda.codigo}`} className="block rounded-tarjeta">
        <ImagenPrenda
          nombre={prenda.nombre}
          fotoUrl={prenda.fotoUrl}
          prioritaria={prioritaria}
          className="transition-shadow group-hover:shadow-tarjeta"
        />
        <h3 className="mt-3 font-sans text-sm font-medium leading-snug sm:text-base">{prenda.nombre}</h3>
        <p className="mt-1 text-sm font-semibold sm:text-base">{formatearPrecio(prenda.precioCentavos)}</p>
        <EtiquetaDisponibilidad agotada={prenda.agotada} className="mt-2" />
      </Link>
    </article>
  )
}
