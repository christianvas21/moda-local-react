import { Link } from 'react-router'
import { formatearPrecio } from '../../utils/formatoPrecio.js'
import ImagenPrenda from '../prenda/ImagenPrenda.jsx'
import SelectorCantidad from '../prenda/SelectorCantidad.jsx'

// Línea del carrito (FR-012, FR-014): foto, nombre con enlace al detalle, talla, cantidad,
// precio unitario, subtotal y "Quitar".
// - "No disponible": la prenda o la talla ya no se venden; sin subtotal y solo "Quitar".
// - Precio cambiado: "El precio cambió: antes $X, ahora $Y".
// `linea` es un elemento de calcularResumen(...).lineas.

export default function LineaCarrito({ linea, onCambiarCantidad, onQuitar }) {
  const { prenda, disponible, talla, cantidad, codigo, precioCambio } = linea
  // Una prenda inactiva ya no llega en el catálogo: se identifica por su código.
  const nombre = prenda?.nombre ?? `Prenda ${codigo}`

  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-4 py-5 sm:grid-cols-[7rem_1fr]">
      <Link to={`/prenda/${codigo}`} tabIndex={-1} aria-hidden="true" className={disponible ? '' : 'opacity-60'}>
        <ImagenPrenda nombre={nombre} fotoUrl={prenda?.fotoUrl ?? null} mostrarNombre={false} />
      </Link>

      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="-my-[0.6875rem] font-sans text-base font-semibold leading-snug">
              {/* Relleno de 11 px arriba y abajo: área táctil de al menos 44 px (FR-043); el margen
                  negativo del título lo compensa para no agrandar el espacio visible */}
              <Link to={`/prenda/${codigo}`} className="inline-block py-[0.6875rem] hover:underline hover:underline-offset-4">
                {nombre}
              </Link>
            </h3>
            <p className="mt-0.5 text-sm text-tinta-suave">Talla: {talla}</p>
            {disponible && (
              <p className="mt-0.5 text-sm text-tinta-suave">
                Precio unitario: {formatearPrecio(linea.precioUnitarioCentavos)}
              </p>
            )}
          </div>

          {disponible ? (
            <p className="shrink-0 text-base font-semibold tabular-nums">
              <span className="sr-only">Subtotal: </span>
              {formatearPrecio(linea.subtotalCentavos)}
            </p>
          ) : (
            <span className="shrink-0 rounded-full bg-tinta px-3 py-1 text-xs font-semibold text-white">No disponible</span>
          )}
        </div>

        {precioCambio && (
          <p className="rounded-control bg-alerta-fondo px-3 py-2 text-sm text-alerta">
            El precio cambió: antes {formatearPrecio(precioCambio.antesCentavos)}, ahora{' '}
            {formatearPrecio(precioCambio.ahoraCentavos)}
          </p>
        )}

        {!disponible && (
          <p className="text-sm text-tinta-suave">
            Esta prenda o talla ya no está disponible. Quítala para poder finalizar la compra.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          {disponible ? (
            <SelectorCantidad
              valor={cantidad}
              onCambiar={(n) => onCambiarCantidad(linea.prendaId, talla, n)}
              etiqueta={`Cantidad de ${nombre}, talla ${talla}`}
            />
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => onQuitar(linea.prendaId, talla)}
            aria-label={`Quitar ${nombre}, talla ${talla}`}
            className="inline-flex min-h-tactil items-center px-2 text-sm font-semibold text-acento underline underline-offset-4 hover:text-acento-oscuro"
          >
            Quitar
          </button>
        </div>
      </div>
    </li>
  )
}
