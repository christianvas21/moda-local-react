import { useId, useRef, useState } from 'react'
import { abrirWhatsApp, whatsappDisponible } from '../../services/whatsappService.js'
import { construirMensajeConsulta } from '../../utils/mensajesWhatsapp.js'
import { MSJ_WHATSAPP_NO_DISPONIBLE } from '../../utils/textosFijos.js'
import Boton from '../ui/Boton.jsx'
import DialogoConsultaAgotado from './DialogoConsultaAgotado.jsx'

// "Consultar por WhatsApp" desde el detalle de una prenda (FR-030, US5-1 a US5-3).
// - No requiere sesión ni carrito.
// - El mensaje sigue PLANTILLA-CONSULTA con la talla elegida, si la hay, y el enlace al detalle.
// - Se abre dentro del mismo clic para que el navegador no bloquee la pestaña (D-13).
// - Sin número de WhatsApp configurado, el botón queda desactivado y se muestra
//   MSJ-WHATSAPP-NO-DISPONIBLE asociado a él (FR-031, US5-4); entonces tampoco hay advertencia.
// - Prenda "Agotado" (CR-001, FR-058, US6-7): antes de WhatsApp aparece la advertencia; "Consultar
//   de todos modos" abre la misma consulta en ese clic y al cancelar el foco vuelve a este botón.

export default function BotonConsultaWhatsApp({ prenda, talla }) {
  const idMensaje = useId()
  const boton = useRef(null)
  const [advirtiendo, setAdvirtiendo] = useState(false)

  const abrirConsulta = () => {
    const urlDetalle = `${window.location.origin}/prenda/${prenda.codigo}`
    abrirWhatsApp(construirMensajeConsulta(prenda, talla, urlDetalle))
  }

  const alPulsar = () => {
    if (prenda.agotada) setAdvirtiendo(true)
    else abrirConsulta()
  }

  const consultarDeTodosModos = () => {
    abrirConsulta()
    setAdvirtiendo(false)
  }

  const cancelar = () => {
    setAdvirtiendo(false)
    boton.current?.focus()
  }

  return (
    <div className="flex flex-col gap-2">
      <Boton
        ref={boton}
        variante="secundaria"
        onClick={alPulsar}
        disabled={!whatsappDisponible}
        aria-describedby={whatsappDisponible ? undefined : idMensaje}
        aria-haspopup={prenda.agotada && whatsappDisponible ? 'dialog' : undefined}
        className="w-full sm:w-auto sm:self-start"
      >
        Consultar por WhatsApp
      </Boton>
      {!whatsappDisponible && (
        <p id={idMensaje} className="text-sm text-tinta-suave">
          {MSJ_WHATSAPP_NO_DISPONIBLE}
        </p>
      )}
      {prenda.agotada && whatsappDisponible && (
        <DialogoConsultaAgotado abierto={advirtiendo} onConsultar={consultarDeTodosModos} onCancelar={cancelar} />
      )}
    </div>
  )
}
