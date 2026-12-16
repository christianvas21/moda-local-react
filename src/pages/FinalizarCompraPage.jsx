import { useEffect, useId, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router'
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
import { useSesion } from '../hooks/useSesion.jsx'
import { useTituloPagina } from '../hooks/useTituloPagina.js'
import { verificarDisponibilidad } from '../services/catalogoService.js'
import { prepararVentana, whatsappDisponible } from '../services/whatsappService.js'
import { calcularResumen } from '../utils/carrito.js'
import { construirMensajePedido } from '../utils/mensajesWhatsapp.js'
import { MSJ_PEDIDO_CON_AGOTADOS, MSJ_SIN_CONEXION, MSJ_WHATSAPP_NO_DISPONIBLE } from '../utils/textosFijos.js'
import { sinErrores, validarDatosEntrega } from '../utils/validaciones.js'

// Finalizar compra (ruta protegida "/finalizar-compra"): FR-024 a FR-029, US3-5 a US3-7 y
// US3-18 a US3-23. El pedido no se guarda en ningún lado: existe solo como mensaje de WhatsApp (FR-023).
// CR-001 (FR-057, research.md D-22): al pulsar "Enviar pedido por WhatsApp" se comprueba la
// disponibilidad vigente; si alguna prenda se agotó, WhatsApp no se abre y se avisa al cliente.

function Cargando() {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-tinta-suave">
      <span aria-hidden="true" className="size-8 animate-spin rounded-full border-2 border-borde border-t-acento" />
      Preparando tu pedido…
    </div>
  )
}

function Formulario({ resumen, onBloqueado }) {
  const { datos, cambiar } = useDatosEntrega()
  const { marcarPendiente } = usePedidoPendiente()
  const { comprobarSesion } = useSesion()
  const [errores, setErrores] = useState({})
  const [errorEnvio, setErrorEnvio] = useState(null)
  const [comprobando, setComprobando] = useState(false)
  const formulario = useRef(null)
  const idSinWhatsapp = useId()
  // Si la pantalla se cierra durante la comprobación (por ejemplo, porque la sesión venció), el envío
  // no continúa: nunca se abre WhatsApp desde una pantalla que el cliente ya no ve (FR-018, SC-007).
  const montado = useRef(true)
  useEffect(() => {
    montado.current = true
    return () => {
      montado.current = false
    }
  }, [])

  const alCambiar = (campo, valor) => {
    cambiar(campo, valor)
    if (errores[campo]) setErrores(({ [campo]: _, ...resto }) => resto)
  }

  // La pestaña de WhatsApp se abre dentro del mismo clic (prepararVentana) y se usa o se cierra
  // cuando termina la comprobación de disponibilidad: el cliente pulsa una sola vez (FR-057, D-22).
  const enviar = async (evento) => {
    evento.preventDefault()
    const nuevos = validarDatosEntrega(datos)
    setErrores(nuevos)
    setErrorEnvio(null)
    if (!sinErrores(nuevos)) {
      formulario.current?.enfocarPrimerError(nuevos)
      return
    }
    // Defensa: el botón ya está desactivado sin número de WhatsApp (FR-031, US5-4).
    if (!whatsappDisponible || comprobando) return

    const ventana = prepararVentana()
    setComprobando(true)

    // Sesión vencida (Edge Cases, FR-018, SC-007): no se envía; la ruta protegida pide iniciar sesión
    // otra vez y se conservan carrito y datos de entrega (FR-050). Sin conexión, MSJ-SIN-CONEXIÓN.
    const vigencia = await comprobarSesion()
    if (!vigencia.sesion) {
      ventana.cancelar()
      if (!montado.current) return
      setComprobando(false)
      if (vigencia.sinConexion) setErrorEnvio({ id: Date.now(), tipo: 'conexion' })
      return
    }

    const ids = resumen.lineas.map((linea) => linea.prendaId)
    let vigentes
    try {
      vigentes = await verificarDisponibilidad(ids)
      if (!montado.current) {
        ventana.cancelar()
        return
      }
    } catch {
      // Sin conexión o tiempo agotado: no se abre WhatsApp y todo se conserva (FR-057, FR-049).
      ventana.cancelar()
      setComprobando(false)
      setErrorEnvio({ id: Date.now(), tipo: 'conexion' })
      return
    }

    if (calcularResumen(resumen.lineas, vigentes).hayNoDisponibles) {
      // Alguna prenda se agotó (o se desactivó, o perdió la talla): no se abre WhatsApp, no se guarda
      // la pregunta "¿Enviaste tu pedido?" y se conservan carrito y datos de entrega (FR-057, FR-028).
      ventana.cancelar()
      setComprobando(false)
      onBloqueado(ids, vigentes)
      setErrorEnvio({ id: Date.now(), tipo: 'agotados' })
      return
    }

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
    ventana.abrir(mensaje)
    setComprobando(false)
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
            {errorEnvio?.tipo === 'agotados' && (
              <Aviso key={errorEnvio.id} tipo="error">
                <p>{MSJ_PEDIDO_CON_AGOTADOS}</p>
                {/* Enlace con área táctil de 44 px (FR-043) */}
                <Link
                  to="/carrito"
                  className="-mb-2 inline-flex min-h-tactil items-center font-semibold underline underline-offset-4"
                >
                  Ir al carrito
                </Link>
              </Aviso>
            )}
            {errorEnvio?.tipo === 'conexion' && (
              <Aviso key={errorEnvio.id} tipo="error">
                {MSJ_SIN_CONEXION}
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
              // Con líneas "No disponible" (envío bloqueado) no se puede confirmar hasta quitarlas (FR-029).
              disabled={!whatsappDisponible || comprobando || resumen.hayNoDisponibles}
              aria-describedby={whatsappDisponible ? undefined : idSinWhatsapp}
            >
              {comprobando ? 'Comprobando disponibilidad…' : 'Enviar pedido por WhatsApp'}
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
  // Tras un envío bloqueado por prendas agotadas, el cliente se queda aquí para leer el aviso (FR-057).
  const [envioBloqueado, setEnvioBloqueado] = useState(false)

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
    // Al entrar con líneas "No disponible" se vuelve al carrito, que explica que hay que quitarlas
    // (FR-029, US3-23). Si se agotaron al enviar, se queda aquí con el aviso y el enlace al carrito.
    if (resumen.hayNoDisponibles && !envioBloqueado) return <Navigate to="/carrito" replace />
    contenido = (
      <Formulario
        resumen={resumen}
        onBloqueado={(ids, vigentes) => {
          setEnvioBloqueado(true)
          catalogo.actualizarPrendas(ids, vigentes)
        }}
      />
    )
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
