import { useId } from 'react'
import { tallasElegibles } from '../../utils/disponibilidad.js'

// Selector de talla (FR-006): radios nativos en su orden (grupo accesible con flechas del teclado).
// Cada opción mide al menos 44 × 44 px.
// - Prenda "Disponible": solo sus tallas disponibles (FR-051, US6-10).
// - Prenda "Agotado" (CR-001, FR-054): todas sus tallas se ven, pero deshabilitadas; la etiqueta
//   y el mensaje de que no hay existencias los muestra el detalle.

const CLASES_OPCION =
  'inline-flex min-h-tactil min-w-tactil items-center justify-center rounded-control border px-3 ' +
  'text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ' +
  'has-focus-visible:outline-acento'

const CLASES_ACTIVA =
  'cursor-pointer border-tinta/20 bg-superficie hover:border-tinta/50 ' +
  'has-checked:border-tinta has-checked:bg-tinta has-checked:text-white'

const CLASES_DESHABILITADA = 'cursor-not-allowed border-dashed border-tinta/25 bg-fondo text-tinta-suave'

export default function SelectorTalla({ prenda, tallaElegida, onElegir, error }) {
  const nombreGrupo = useId()
  const idError = useId()
  const agotada = prenda.agotada
  const opciones = agotada ? prenda.tallas : tallasElegibles(prenda)

  if (opciones.length === 0) return null

  return (
    <fieldset disabled={agotada} aria-describedby={error ? idError : undefined}>
      <legend className="mb-2 text-sm font-semibold">Talla</legend>
      <div className="flex flex-wrap gap-2">
        {opciones.map(({ talla }) => (
          <label key={talla} className={`${CLASES_OPCION} ${agotada ? CLASES_DESHABILITADA : CLASES_ACTIVA}`}>
            <input
              type="radio"
              name={nombreGrupo}
              value={talla}
              checked={!agotada && tallaElegida === talla}
              onChange={() => onElegir(talla)}
              disabled={agotada}
              className="sr-only"
            />
            {talla}
          </label>
        ))}
      </div>
      {error && (
        <p id={idError} role="alert" className="mt-2 text-sm text-error">
          {error}
        </p>
      )}
    </fieldset>
  )
}
