import { formatearPrecio } from '../../utils/formatoPrecio.js'
import { AVISO_ENVIO, AVISO_PAGO } from '../../utils/textosFijos.js'
import Aviso from '../ui/Aviso.jsx'

// Resumen del pedido, reutilizable en el carrito y en finalizar compra.
// - Total en dólares con la función única de formato (FR-007, D-11); no incluye envío (FR-040).
// - AVISO-PAGO y AVISO-ENVÍO siempre junto al total (FR-033, FR-040, SC-006).
// - `lineas` (opcional): detalle de solo lectura, para finalizar compra (US3-22). Si la comprobación
//   de disponibilidad bloquea el envío, las líneas afectadas se ven "No disponible" (CR-001, FR-057).
// - `children`: acción principal debajo de los avisos (por ejemplo "Finalizar compra").

export default function ResumenPedido({ totalCentavos, lineas, titulo = 'Resumen del pedido', children }) {
  return (
    <section aria-labelledby="titulo-resumen" className="rounded-tarjeta border border-borde bg-superficie p-5 shadow-tarjeta">
      <h2 id="titulo-resumen" className="text-xl font-semibold">
        {titulo}
      </h2>

      {lineas && lineas.length > 0 && (
        <ul className="mt-4 divide-y divide-borde text-sm">
          {lineas.map((linea) => (
            <li key={`${linea.prendaId}-${linea.talla}`} className="flex justify-between gap-4 py-2">
              <span className="min-w-0">
                {linea.prenda?.nombre ?? linea.codigo}
                <span className="block text-tinta-suave">
                  Talla {linea.talla} · {linea.cantidad}
                  {linea.disponible === false ? '' : ` × ${formatearPrecio(linea.precioUnitarioCentavos)}`}
                </span>
              </span>
              {linea.disponible === false ? (
                <span className="h-fit shrink-0 rounded-full bg-tinta px-3 py-1 text-xs font-semibold text-white">
                  No disponible
                </span>
              ) : (
                <span className="shrink-0 font-semibold tabular-nums">{formatearPrecio(linea.subtotalCentavos)}</span>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 flex items-baseline justify-between gap-4 border-t border-borde pt-4">
        <span className="text-base font-semibold">Total</span>
        <span className="text-2xl font-semibold tabular-nums">{formatearPrecio(totalCentavos)}</span>
      </p>

      <div className="mt-4 flex flex-col gap-2">
        <Aviso>{AVISO_PAGO}</Aviso>
        <Aviso>{AVISO_ENVIO}</Aviso>
      </div>

      {children && <div className="mt-5">{children}</div>}
    </section>
  )
}
