import { formatearPrecio } from '../../utils/formatoPrecio.js'
import { AVISO_PAGO_TOTAL } from '../../utils/textosFijos.js'
import Aviso from '../ui/Aviso.jsx'

// Forma de pago en finalizar compra (FR-032, FR-034, US4-2, US4-3, US4-5).
// "Efectivo contra entrega" es la única opción: un solo botón de opción ya marcado, que el cliente
// no puede desmarcar ni cambiar porque no hay otra opción. No existe ningún campo de tarjeta ni de
// pago en línea. Debajo, AVISO-PAGO-TOTAL con el total del pedido.

export default function FormaDePago({ totalCentavos }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-base font-semibold">Forma de pago</legend>

      <label className="flex min-h-tactil items-center gap-3 rounded-control border border-acento/40 bg-acento-suave px-4 py-2">
        <input
          type="radio"
          name="forma-de-pago"
          value="efectivo-contra-entrega"
          checked
          readOnly
          className="size-5 shrink-0 accent-acento"
        />
        <span className="flex flex-col">
          <span className="font-semibold">Efectivo contra entrega</span>
          <span className="text-sm text-tinta-suave">Única forma de pago</span>
        </span>
      </label>

      <Aviso>{AVISO_PAGO_TOTAL(formatearPrecio(totalCentavos))}</Aviso>
    </fieldset>
  )
}
