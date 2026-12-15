import { Link } from 'react-router'
import { formatearPrecio } from '../../utils/formatoPrecio.js'
import ImagenPrenda from '../prenda/ImagenPrenda.jsx'

// Tarjeta del catálogo: foto, nombre y precio (FR-005); "Agotada" si no tiene tallas disponibles.
export default function TarjetaPrenda({ prenda, prioritaria = false }) {
  return (
    <article className="group">
      <Link to={`/prenda/${prenda.codigo}`} className="block rounded-tarjeta">
        <div className="relative">
          <ImagenPrenda
            nombre={prenda.nombre}
            fotoUrl={prenda.fotoUrl}
            prioritaria={prioritaria}
            className="transition-shadow group-hover:shadow-tarjeta"
          />
          {prenda.agotada && (
            <span className="absolute left-2 top-2 rounded-full bg-tinta px-3 py-1 text-xs font-semibold text-white">
              Agotada
            </span>
          )}
        </div>
        <h3 className="mt-3 font-sans text-sm font-medium leading-snug sm:text-base">{prenda.nombre}</h3>
        <p className="mt-1 text-sm font-semibold sm:text-base">{formatearPrecio(prenda.precioCentavos)}</p>
      </Link>
    </article>
  )
}
