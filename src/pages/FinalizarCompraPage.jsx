import { useId, useRef, useState } from 'react'
import { Navigate } from 'react-router'
import ResumenPedido from '../components/carrito/ResumenPedido.jsx'
import FormaDePago from '../components/checkout/FormaDePago.jsx'
import FormularioEntrega from '../components/checkout/FormularioEntrega.jsx'
import Aviso from '../components/ui/Aviso.jsx'
import Boton from '../components/ui/Boton.jsx'
import EstadoMensaje from '../components/ui/EstadoMensaje.jsx'
import { useCarrito } from '../hooks/useCarrito.jsx'
import { useCatalogo } from '../hooks/useCatalogo.js'
import { useDatosEntrega } from '../hooks/useDatosEntrega.js'
import { usePedidoPendiente } from '../hooks/usePedidoPendiente.js'
import { useTituloPagina } from '../hooks/useTituloPagina.js'
import { abrirWhatsApp, whatsappDisponible } from '../services/whatsappService.js'
import { calcularResumen } from '../utils/carrito.js'
import { construirMensajePedido } from '../utils/mensajesWhatsapp.js'
import { MSJ_WHATSAPP_NO_DISPONIBLE } from '../utils/textosFijos.js'
import { sinErrores, validarDatosEntrega } from '../utils/validaciones.js'

// Finalizar compra (ruta protegida "/finalizar-compra"): FR-024 a FR-029, US3-5 a US3-7 y
// US3-18 a US3-23. El pedido no se guarda en ningún lado: existe solo como mensaje de WhatsApp (FR-023).

function Cargando() {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-tinta-suave">
      <span aria-hidden="true" className="size-8 animate-spin rounded-full border-2 border-borde border-t-acento" />
      Preparando tu pedido…
    </div>
  )
}

function Formulario({ resumen }) {
  const { datos, cambiar } = useDatosEntrega()
  const { marcarPendiente } = usePedidoPendiente()
  const [errores, setErrores] = useState({})
  const [errorEnvio, setErrorEnvio] = useState(null)
  const formulario = useRef(null)
  const idSinWhatsapp = useId()

  const alCambiar = (campo, valor) => {
    cambiar(campo, valor)
    if (errores[campo]) setErrores(({ [campo]: _, ...resto }) => resto)
  }

  // Todo ocurre dentro del mismo clic, para que el navegador no bloquee la pestaña de WhatsApp.
  const enviar = (evento) => {
    evento.preventDefault()
    const nuevos = validarDatosEntrega(datos)
    setErrores(nuevos)
    setErrorEnvio(null)
    if (!sinErrores(nuevos)) {
      formulario.current?.enfocarPrimerError(nuevos)
      return
    }
    // Defensa: el botón ya está desactivado sin número de WhatsApp (FR-031, US5-4).
    if (!whatsappDisponible) return

    // Montos tomados del mismo resumen que se muestra: coinciden con el carrito (FR-027, SC-004).
    const mensaje = construirMensajePedido(
      resumen.lineas.map((linea) => ({
        nombre: linea.prenda.nombre,
        talla: linea.talla,
        cantidad: linea.cantidad,
        subtotalCentavos: linea.subtotalCentavos,
      })),
      resumen.totalCentavos,
      datos,
    )
    marcarPendiente()
    abrirWhatsApp(mensaje)
  }

  const hayErrores = !sinErrores(errores)

  return (
    <form noValidate onSubmit={enviar} className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
      <div className="flex flex-col gap-4">
        <FormularioEntrega ref={formulario} datos={datos} errores={errores} onCambiar={alCambiar} />
      </div>

      <div className="lg:sticky lg:top-20">
        <ResumenPedido totalCentavos={resumen.totalCentavos} lineas={resumen.lineas}>
          <div className="flex flex-col gap-3">
            {/* Forma de pago única y AVISO-PAGO-TOTAL junto al total (FR-034, US4-2, US4-5). */}
            <FormaDePago totalCentavos={resumen.totalCentavos} />
            {hayErrores && (
              <p role="alert" className="text-sm text-error">
                Revisa los datos de entrega marcados para continuar.
              </p>
            )}
            {errorEnvio && (
              <Aviso key={errorEnvio.id} tipo="error">
                {errorEnvio.texto}
              </Aviso>
            )}
            {/* Sin número de WhatsApp configurado no se puede confirmar el pedido (FR-031, US5-4). */}
            {!whatsappDisponible && (
              <Aviso tipo="alerta" anunciar={false}>
                <span id={idSinWhatsapp}>{MSJ_WHATSAPP_NO_DISPONIBLE}</span>
              </Aviso>
            )}
            <Boton
              type="submit"
              anchoCompleto
              disabled={!whatsappDisponible}
              aria-describedby={whatsappDisponible ? undefined : idSinWhatsapp}
            >
              Enviar pedido por WhatsApp
            </Boton>
          </div>
        </ResumenPedido>
      </div>
    </form>
  )
}

export default function FinalizarCompraPage() {
  useTituloPagina('Finalizar compra')
  const { lineas } = useCarrito()
  const catalogo = useCatalogo()

  // Carrito vacío: nada que finalizar (FR-029).
  if (lineas.length === 0) return <Navigate to="/carrito" replace />

  let contenido
  if (catalogo.estado === 'cargando') {
    contenido = <Cargando />
  } else if (catalogo.estado === 'error') {
    contenido = (
      <EstadoMensaje
        tipo="error"
        titulo="No pudimos preparar tu pedido"
        texto="Tu carrito y tus datos se conservan. Revisa tu conexión a internet e inténtalo de nuevo."
        accion={{ etiqueta: 'Reintentar', onClick: catalogo.reintentar }}
      />
    )
  } else {
    const resumen = calcularResumen(lineas, catalogo.prendas)
    // Con líneas "No disponible" se vuelve al carrito, que explica que hay que quitarlas (FR-029, US3-23).
    if (resumen.hayNoDisponibles) return <Navigate to="/carrito" replace />
    contenido = <Formulario resumen={resumen} />
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-semibold sm:text-4xl">Finalizar compra</h1>
        <p className="mt-1 text-tinta-suave">Completa tus datos y envía tu pedido a la tienda por WhatsApp.</p>
      </header>
      {contenido}
    </div>
  )
}
