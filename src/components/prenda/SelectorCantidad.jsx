import { CANTIDAD_MAXIMA, CANTIDAD_MINIMA } from '../../utils/carrito.js'

// Selector de cantidad con botones − y + de 44 × 44 px y el valor visible, de 1 a 10 (FR-006, FR-011).
// `etiqueta` nombra el grupo para lectores de pantalla (por ejemplo "Cantidad de Camisa, talla M").

function BotonPaso({ etiqueta, onClick, disabled, children }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex size-tactil items-center justify-center text-xl font-semibold text-tinta transition-colors hover:bg-fondo disabled:cursor-not-allowed disabled:text-tinta/30 disabled:hover:bg-transparent"
    >
      <span aria-hidden="true">{children}</span>
    </button>
  )
}

export default function SelectorCantidad({
  valor,
  onCambiar,
  etiqueta = 'Cantidad',
  minimo = CANTIDAD_MINIMA,
  maximo = CANTIDAD_MAXIMA,
  disabled = false,
}) {
  return (
    <div
      role="group"
      aria-label={etiqueta}
      className="inline-flex items-center overflow-hidden rounded-control border border-tinta/20 bg-superficie"
    >
      <BotonPaso
        etiqueta="Disminuir cantidad"
        onClick={() => onCambiar(valor - 1)}
        disabled={disabled || valor <= minimo}
      >
        −
      </BotonPaso>
      <output aria-live="polite" className="min-w-10 text-center text-base font-semibold tabular-nums">
        {valor}
      </output>
      <BotonPaso
        etiqueta="Aumentar cantidad"
        onClick={() => onCambiar(valor + 1)}
        disabled={disabled || valor >= maximo}
      >
        +
      </BotonPaso>
    </div>
  )
}
