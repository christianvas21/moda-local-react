import { useId } from 'react'

// Selector de talla (FR-006): solo tallas disponibles, en su orden, como radios nativos
// (grupo accesible con flechas del teclado). Cada opción mide al menos 44 × 44 px.
// Sin tallas disponibles muestra "Agotada" (Edge Cases).

export default function SelectorTalla({ tallas, tallaElegida, onElegir, error }) {
  const nombreGrupo = useId()
  const idError = useId()
  const disponibles = tallas.filter((t) => t.disponible)

  if (disponibles.length === 0) {
    return (
      <p className="inline-flex rounded-full bg-tinta px-4 py-2 text-sm font-semibold text-white">Agotada</p>
    )
  }

  return (
    <fieldset aria-describedby={error ? idError : undefined}>
      <legend className="mb-2 text-sm font-semibold">Talla</legend>
      <div className="flex flex-wrap gap-2">
        {disponibles.map(({ talla }) => (
          <label
            key={talla}
            className={
              'inline-flex min-h-tactil min-w-tactil cursor-pointer items-center justify-center rounded-control border px-3 ' +
              'text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ' +
              'has-focus-visible:outline-acento has-checked:border-tinta has-checked:bg-tinta has-checked:text-white ' +
              'border-tinta/20 bg-superficie hover:border-tinta/50'
            }
          >
            <input
              type="radio"
              name={nombreGrupo}
              value={talla}
              checked={tallaElegida === talla}
              onChange={() => onElegir(talla)}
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
