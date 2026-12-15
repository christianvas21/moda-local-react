import { useId, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import BotonConsultaWhatsApp from '../components/prenda/BotonConsultaWhatsApp.jsx'
import EtiquetaDisponibilidad from '../components/prenda/EtiquetaDisponibilidad.jsx'
import ImagenPrenda from '../components/prenda/ImagenPrenda.jsx'
import SelectorCantidad from '../components/prenda/SelectorCantidad.jsx'
import SelectorTalla from '../components/prenda/SelectorTalla.jsx'
import Aviso from '../components/ui/Aviso.jsx'
import Boton from '../components/ui/Boton.jsx'
import EstadoMensaje from '../components/ui/EstadoMensaje.jsx'
import { useCarrito } from '../hooks/useCarrito.jsx'
import { usePrenda } from '../hooks/usePrenda.js'
import { useTituloPagina } from '../hooks/useTituloPagina.js'
import { formatearPrecio } from '../utils/formatoPrecio.js'
import { MSJ_SIN_EXISTENCIAS } from '../utils/textosFijos.js'

// Detalle de una prenda (ruta "/prenda/:codigo"): US1-5 y US1-9.
// Agregar al carrito: US2-1 a US2-3 y US2-10. Consulta por WhatsApp con la talla elegida: US5-1 a US5-3.
// Disponibilidad (CR-001): etiqueta junto al precio y prenda "Agotado" sin forma de llegar al carrito
// (FR-053, FR-054, FR-059, US6-3, US6-4).

function EnlaceVolver() {
  return (
    <Link
      to="/"
      className="inline-flex min-h-tactil items-center gap-1 text-sm font-medium text-tinta-suave hover:text-tinta"
    >
      <span aria-hidden="true">←</span> Volver al catálogo
    </Link>
  )
}

function DetalleCargando() {
  return (
    <div aria-busy="true" className="grid animate-pulse gap-6 md:grid-cols-2 md:gap-10">
      <p className="sr-only" role="status">
        Cargando la prenda…
      </p>
      <div aria-hidden="true" className="aspect-[3/4] rounded-tarjeta bg-borde" />
      <div aria-hidden="true" className="flex flex-col gap-3">
        <div className="h-8 w-3/4 rounded bg-borde" />
        <div className="h-6 w-1/4 rounded bg-borde" />
        <div className="h-20 w-full rounded bg-borde" />
      </div>
    </div>
  )
}

// Agregar al carrito (FR-009, US2-1 a US2-3, US2-10): pide talla, respeta los topes y confirma.
// Prenda "Agotado" (FR-054, FR-059): cantidad deshabilitada y botón con aria-disabled, que sigue
// enfocable para que el lector de pantalla anuncie MSJ-SIN-EXISTENCIAS; el manejador también
// rechaza la acción (teclado, toque o dirección directa).
function AgregarAlCarrito({ prenda, tallaElegida, onFaltaTalla }) {
  const { agregar } = useCarrito()
  const idSinExistencias = useId()
  const [cantidad, setCantidad] = useState(1)
  // `id` cambia en cada intento para que el aviso se vuelva a anunciar aunque el texto sea igual.
  const [resultado, setResultado] = useState(null)

  const alAgregar = () => {
    if (prenda.agotada) return
    if (!tallaElegida) {
      setResultado(null)
      onFaltaTalla()
      return
    }
    const { agregada, aviso } = agregar({
      prendaId: prenda.id,
      codigo: prenda.codigo,
      talla: tallaElegida,
      cantidad,
      precioCentavos: prenda.precioCentavos,
    })
    setResultado({
      id: Date.now(),
      tipo: aviso ? 'alerta' : 'exito',
      texto:
        aviso ??
        `Agregaste ${cantidad} ${cantidad === 1 ? 'unidad' : 'unidades'} en talla ${tallaElegida} al carrito.`,
      agregada,
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-sm font-semibold">Cantidad</p>
        <SelectorCantidad
          valor={cantidad}
          onCambiar={(n) => {
            setCantidad(n)
            setResultado(null)
          }}
          etiqueta="Cantidad"
          disabled={prenda.agotada}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Boton
          onClick={alAgregar}
          aria-disabled={prenda.agotada || undefined}
          aria-describedby={prenda.agotada ? idSinExistencias : undefined}
          className="w-full aria-disabled:cursor-not-allowed aria-disabled:opacity-50 sm:w-auto sm:self-start"
        >
          Agregar al carrito
        </Boton>
        {prenda.agotada && (
          <p id={idSinExistencias} className="text-sm font-medium text-tinta">
            {MSJ_SIN_EXISTENCIAS}
          </p>
        )}
      </div>

      {resultado && (
        <Aviso key={resultado.id} tipo={resultado.tipo}>
          <span>{resultado.texto}</span>{' '}
          {(resultado.agregada || resultado.tipo === 'alerta') && (
            <Link to="/carrito" className="font-semibold underline underline-offset-4">
              Ver carrito
            </Link>
          )}
        </Aviso>
      )}
    </div>
  )
}

function DetalleListo({ prenda }) {
  const [tallaElegida, setTallaElegida] = useState('')
  const [errorTalla, setErrorTalla] = useState('')
  const zonaTallas = useRef(null)

  const pedirTalla = () => {
    setErrorTalla('Elige una talla')
    zonaTallas.current?.querySelector('input[type="radio"]')?.focus()
  }

  return (
    <article className="grid gap-6 md:grid-cols-2 md:gap-10">
      <ImagenPrenda nombre={prenda.nombre} fotoUrl={prenda.fotoUrl} prioritaria />

      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">{prenda.nombre}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-2xl font-semibold">{formatearPrecio(prenda.precioCentavos)}</p>
            <EtiquetaDisponibilidad agotada={prenda.agotada} />
          </div>
          <p className="mt-1 text-sm text-tinta-suave">Código: {prenda.codigo}</p>
        </div>

        {prenda.descripcion && <p className="leading-relaxed text-tinta-suave">{prenda.descripcion}</p>}

        <div ref={zonaTallas}>
          <SelectorTalla
            prenda={prenda}
            tallaElegida={tallaElegida}
            onElegir={(talla) => {
              setTallaElegida(talla)
              setErrorTalla('')
            }}
            error={errorTalla}
          />
        </div>

        <AgregarAlCarrito prenda={prenda} tallaElegida={tallaElegida} onFaltaTalla={pedirTalla} />

        <BotonConsultaWhatsApp prenda={prenda} talla={tallaElegida} />
      </div>
    </article>
  )
}

export default function DetallePrendaPage() {
  const { codigo } = useParams()
  const { estado, prenda, reintentar } = usePrenda(codigo)

  const titulos = { cargando: 'Cargando prenda', error: 'Error', 'no-encontrada': 'Prenda no disponible' }
  useTituloPagina(estado === 'listo' ? prenda.nombre : titulos[estado])

  return (
    <div className="flex flex-col gap-4">
      <EnlaceVolver />

      {estado === 'cargando' && <DetalleCargando />}

      {estado === 'error' && (
        <EstadoMensaje
          tipo="error"
          titulo="No pudimos cargar la prenda"
          texto="Revisa tu conexión a internet e inténtalo de nuevo."
          accion={{ etiqueta: 'Reintentar', onClick: reintentar }}
        />
      )}

      {estado === 'no-encontrada' && (
        <EstadoMensaje
          titulo="Esta prenda no está disponible"
          texto="Puede que se haya agotado o que ya no esté en el catálogo."
          accion={{ etiqueta: 'Volver al catálogo', to: '/' }}
        />
      )}

      {estado === 'listo' && <DetalleListo key={prenda.id} prenda={prenda} />}
    </div>
  )
}
