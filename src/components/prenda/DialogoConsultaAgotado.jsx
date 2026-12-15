import { ADVERTENCIA_CONSULTA_AGOTADO } from '../../utils/textosFijos.js'
import Boton from '../ui/Boton.jsx'
import Dialogo from '../ui/Dialogo.jsx'

// Advertencia antes de consultar por WhatsApp una prenda "Agotado" (CR-001, FR-058, US6-7).
// - "Consultar de todos modos" abre la consulta (la abre quien usa el diálogo, dentro de ese clic).
// - "Cancelar", Escape o tocar fuera del cuadro lo cierran sin abrir WhatsApp.
// - Los botones miden al menos 44 × 44 px (Boton, FR-043).

export default function DialogoConsultaAgotado({ abierto, onConsultar, onCancelar }) {
  return (
    <Dialogo abierto={abierto} titulo="Prenda agotada" permitirEscape cerrarAlTocarFuera onCerrar={onCancelar}>
      <p className="mb-6 leading-relaxed text-tinta-suave">{ADVERTENCIA_CONSULTA_AGOTADO}</p>
      <div className="flex flex-col gap-3">
        <Boton anchoCompleto onClick={onConsultar}>
          Consultar de todos modos
        </Boton>
        <Boton anchoCompleto variante="secundaria" onClick={onCancelar}>
          Cancelar
        </Boton>
      </div>
    </Dialogo>
  )
}
