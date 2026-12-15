import { useId } from 'react'
import { useSearchParams } from 'react-router'
import LineaCarrito from '../components/carrito/LineaCarrito.jsx'
import ResumenPedido from '../components/carrito/ResumenPedido.jsx'
import Aviso from '../components/ui/Aviso.jsx'
import Boton from '../components/ui/Boton.jsx'
import EstadoMensaje from '../components/ui/EstadoMensaje.jsx'
import { useCarrito } from '../hooks/useCarrito.jsx'
import { useCatalogo } from '../hooks/useCatalogo.js'
import { useTituloPagina } from '../hooks/useTituloPagina.js'
import { calcularResumen } from '../utils/carrito.js'

// Carrito (ruta "/carrito"): US2-5 a US2-9, US2-11 y FR-029.
// Las líneas guardadas se cruzan con el catálogo vigente para usar precios y disponibilidad
// actuales (FR-014). Se usa sin sesión (FR-015).

function LineasCargando({ cantidad }) {
  return (
    <ul aria-busy="true" className="animate-pulse divide-y divide-borde">
      <li className="sr-only" role="status">
        Cargando el carrito…
      </li>
      {Array.from({ length: cantidad }, (_, i) => (
        <li key={i} aria-hidden="true" className="grid grid-cols-[5.5rem_1fr] gap-4 py-5 sm:grid-cols-[7rem_1fr]">
          <div className="aspect-[3/4] rounded-tarjeta bg-borde" />
          <div className="flex flex-col gap-2">
            <div className="h-5 w-2/3 rounded bg-borde" />
            <div className="h-4 w-1/4 rounded bg-borde" />
            <div className="mt-2 h-11 w-32 rounded-control bg-borde" />
          </div>
        </li>
      ))}
    </ul>
  )
}

function CarritoConLineas({ lineas, catalogo, cambiarCantidad, quitar }) {
  const idExplicacion = useId()
  const resumen = calcularResumen(lineas, catalogo.prendas)

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <section aria-label="Prendas en el carrito">
        <ul className="divide-y divide-borde border-y border-borde">
          {resumen.lineas.map((linea) => (
            <LineaCarrito
              key={`${linea.prendaId}-${linea.talla}`}
              linea={linea}
              onCambiarCantidad={cambiarCantidad}
              onQuitar={quitar}
            />
          ))}
        </ul>
      </section>

      <div className="lg:sticky lg:top-20">
        <ResumenPedido totalCentavos={resumen.totalCentavos}>
          {resumen.hayNoDisponibles ? (
            <>
              <Boton anchoCompleto disabled aria-describedby={idExplicacion}>
                Finalizar compra
              </Boton>
              <p id={idExplicacion} className="mt-2 text-sm text-error">
                Quita las prendas marcadas como "No disponible" para poder finalizar la compra.
              </p>
            </>
          ) : (
            <Boton anchoCompleto to="/finalizar-compra">
              Finalizar compra
            </Boton>
          )}
        </ResumenPedido>
      </div>
    </div>
  )
}

export default function CarritoPage() {
  useTituloPagina('Carrito')
  const { lineas, cantidadPrendas, cambiarCantidad, quitar } = useCarrito()
  const catalogo = useCatalogo()
  const [parametros] = useSearchParams()
  // Llega aquí tras "Sí, ya lo envié" (US3-8)
  const pedidoEnviado = parametros.get('enviado') === '1'

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-semibold sm:text-4xl">Carrito</h1>
        {lineas.length > 0 && (
          <p className="mt-1 text-tinta-suave">
            {cantidadPrendas} {cantidadPrendas === 1 ? 'prenda' : 'prendas'}
          </p>
        )}
      </header>

      {pedidoEnviado && (
        <Aviso tipo="exito">Tu pedido fue enviado. Te escribiremos por WhatsApp para coordinar la entrega.</Aviso>
      )}

      {lineas.length === 0 ? (
        <EstadoMensaje
          titulo="Tu carrito está vacío"
          texto="Explora el catálogo y agrega las prendas que te gusten."
          accion={{ etiqueta: 'Volver al catálogo', to: '/' }}
        />
      ) : catalogo.estado === 'error' ? (
        <EstadoMensaje
          tipo="error"
          titulo="No pudimos cargar los precios del carrito"
          texto="Tus prendas siguen guardadas. Revisa tu conexión a internet e inténtalo de nuevo."
          accion={{ etiqueta: 'Reintentar', onClick: catalogo.reintentar }}
        />
      ) : catalogo.estado === 'cargando' ? (
        <LineasCargando cantidad={Math.min(lineas.length, 4)} />
      ) : (
        <CarritoConLineas
          lineas={lineas}
          catalogo={catalogo}
          cambiarCantidad={cambiarCantidad}
          quitar={quitar}
        />
      )}
    </div>
  )
}
