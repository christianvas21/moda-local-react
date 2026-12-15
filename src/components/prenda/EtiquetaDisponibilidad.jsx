import { ETIQUETA_AGOTADO, ETIQUETA_DISPONIBLE } from '../../utils/textosFijos.js'

// Etiqueta "Disponible" / "Agotado" de una prenda (CR-001: FR-052, FR-053, FR-059; research.md D-23).
// - Siempre con texto: el color y el punto solo acompañan, no comunican por sí solos.
// - Contraste AA con los tokens de @theme: éxito sobre su fondo (6.8:1) y blanco sobre tinta.
// - Es texto normal dentro del flujo, así el lector de pantalla la lee junto al nombre y al precio.

const ESTILOS = {
  disponible: 'border-exito/30 bg-exito-fondo text-exito',
  agotado: 'border-tinta bg-tinta text-white',
}

export default function EtiquetaDisponibilidad({ agotada, className = '' }) {
  const clave = agotada ? 'agotado' : 'disponible'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ESTILOS[clave]} ${className}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {agotada ? ETIQUETA_AGOTADO : ETIQUETA_DISPONIBLE}
    </span>
  )
}
