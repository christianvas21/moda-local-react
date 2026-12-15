import { useState } from 'react'

// Foto de una prenda en proporción 3:4 (evita saltos al cargar).
// - alt = nombre de la prenda (FR-044).
// - Sin foto o si la foto no carga: imagen de reemplazo neutra con el nombre encima (Edge Cases).
const REEMPLAZO = '/imagenes/prenda-sin-foto.svg'

// `mostrarNombre = false` en miniaturas (carrito), donde el nombre ya está al lado.
export default function ImagenPrenda({ nombre, fotoUrl, prioritaria = false, mostrarNombre = true, className = '' }) {
  // Se recuerda qué URL falló: si cambia la foto, se vuelve a intentar.
  const [urlFallida, setUrlFallida] = useState(null)
  const usarReemplazo = !fotoUrl || urlFallida === fotoUrl

  return (
    <div className={`relative aspect-[3/4] overflow-hidden rounded-tarjeta bg-borde/40 ${className}`}>
      <img
        src={usarReemplazo ? REEMPLAZO : fotoUrl}
        alt={nombre}
        loading={prioritaria ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setUrlFallida(fotoUrl)}
        className="size-full object-cover"
      />
      {usarReemplazo && mostrarNombre && (
        <span
          aria-hidden="true"
          className="absolute inset-x-3 bottom-4 text-center font-titulo text-sm text-tinta-suave sm:text-base"
        >
          {nombre}
        </span>
      )}
    </div>
  )
}
