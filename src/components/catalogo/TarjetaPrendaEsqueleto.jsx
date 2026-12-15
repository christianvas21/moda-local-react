// Silueta de una tarjeta mientras carga el catálogo (FR-038, US1-10). Decorativa.
export default function TarjetaPrendaEsqueleto() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="aspect-[3/4] rounded-tarjeta bg-borde" />
      <div className="mt-3 h-4 w-4/5 rounded bg-borde" />
      <div className="mt-2 h-4 w-1/3 rounded bg-borde" />
    </div>
  )
}
