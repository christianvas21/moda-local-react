import { useId } from 'react'
import { abrirWhatsApp, whatsappDisponible } from '../../services/whatsappService.js'
import { construirMensajeConsulta } from '../../utils/mensajesWhatsapp.js'
import { MSJ_WHATSAPP_NO_DISPONIBLE } from '../../utils/textosFijos.js'
import Boton from '../ui/Boton.jsx'

// "Consultar por WhatsApp" desde el detalle de una prenda (FR-030, US5-1 a US5-3).
// - No requiere sesión ni carrito.
// - El mensaje sigue PLANTILLA-CONSULTA con la talla elegida, si la hay, y el enlace al detalle.
// - Se abre dentro del mismo clic para que el navegador no bloquee la pestaña (D-13).
// - Sin número de WhatsApp configurado, el botón queda desactivado y se muestra
//   MSJ-WHATSAPP-NO-DISPONIBLE asociado a él (FR-031, US5-4).

export default function BotonConsultaWhatsApp({ prenda, talla }) {
  const idMensaje = useId()

  const consultar = () => {
    const urlDetalle = `${window.location.origin}/prenda/${prenda.codigo}`
    abrirWhatsApp(construirMensajeConsulta(prenda, talla, urlDetalle))
  }

  return (
    <div className="flex flex-col gap-2">
      <Boton
        variante="secundaria"
        onClick={consultar}
        disabled={!whatsappDisponible}
        aria-describedby={whatsappDisponible ? undefined : idMensaje}
        className="w-full sm:w-auto sm:self-start"
      >
        Consultar por WhatsApp
      </Boton>
      {!whatsappDisponible && (
        <p id={idMensaje} className="text-sm text-tinta-suave">
          {MSJ_WHATSAPP_NO_DISPONIBLE}
        </p>
      )}
    </div>
  )
}
