// Filtro por categoría (FR-002, FR-003): "Todas" + categorías en su orden.
// En 360 px se desplaza en horizontal dentro de sí mismo, sin desbordar la página (FR-037).

function BotonCategoria({ activo, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={
        'inline-flex min-h-tactil shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors ' +
        (activo
          ? 'border-tinta bg-tinta text-white'
          : 'border-tinta/20 bg-superficie text-tinta hover:border-tinta/50')
      }
    >
      {children}
    </button>
  )
}

export default function FiltroCategorias({ categorias, slugActivo, onElegir }) {
  return (
    <nav aria-label="Categorías" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="flex w-max gap-2 py-1">
        <li>
          <BotonCategoria activo={!slugActivo} onClick={() => onElegir('')}>
            Todas
          </BotonCategoria>
        </li>
        {categorias.map((categoria) => (
          <li key={categoria.id}>
            <BotonCategoria activo={slugActivo === categoria.slug} onClick={() => onElegir(categoria.slug)}>
              {categoria.nombre}
            </BotonCategoria>
          </li>
        ))}
      </ul>
    </nav>
  )
}
