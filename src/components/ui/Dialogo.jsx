import { useEffect, useId, useRef } from 'react'

// Diálogo modal accesible sobre <dialog> nativo (research.md D-17).
// - El navegador atrapa el foco y lo pone en el primer control (o en el que tenga autoFocus).
// - Con permitirEscape = false, Escape no lo cierra: la persona debe elegir una opción
//   (lo usa "¿Enviaste tu pedido?", FR-028).
// - Con cerrarAlTocarFuera = true, tocar el fondo fuera del cuadro equivale a cerrar (onCerrar).

export default function Dialogo({ abierto, titulo, permitirEscape = false, cerrarAlTocarFuera = false, onCerrar, children }) {
  const referencia = useRef(null)
  const idTitulo = useId()
  const abiertoRef = useRef(abierto)

  // Abrir o cerrar según la propiedad `abierto`
  useEffect(() => {
    abiertoRef.current = abierto
    const dialogo = referencia.current
    if (!dialogo) return
    if (abierto && !dialogo.open) dialogo.showModal()
    if (!abierto && dialogo.open) dialogo.close()
  }, [abierto])

  // Escape y cierres que no pidió la aplicación
  useEffect(() => {
    const dialogo = referencia.current
    if (!dialogo) return undefined

    const alCancelar = (evento) => {
      if (!permitirEscape) evento.preventDefault()
    }
    const alCerrar = () => {
      if (!abiertoRef.current) return
      if (permitirEscape) {
        onCerrar?.()
      } else {
        // Algunos navegadores cierran igual tras pulsar Escape dos veces: se vuelve a abrir.
        dialogo.showModal()
      }
    }

    dialogo.addEventListener('cancel', alCancelar)
    dialogo.addEventListener('close', alCerrar)
    return () => {
      dialogo.removeEventListener('cancel', alCancelar)
      dialogo.removeEventListener('close', alCerrar)
    }
  }, [permitirEscape, onCerrar])

  // El fondo pertenece al propio <dialog>: un clic cuyo destino es el <dialog> y que cae fuera de su
  // recuadro es un toque en el fondo (los clics en el contenido o con teclado tienen otro destino).
  const alTocar = (evento) => {
    if (!cerrarAlTocarFuera || evento.target !== evento.currentTarget) return
    const caja = evento.currentTarget.getBoundingClientRect()
    const fuera =
      evento.clientX < caja.left || evento.clientX > caja.right || evento.clientY < caja.top || evento.clientY > caja.bottom
    if (fuera) onCerrar?.()
  }

  return (
    <dialog
      ref={referencia}
      onClick={alTocar}
      aria-labelledby={idTitulo}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-tarjeta bg-superficie p-6 text-tinta shadow-tarjeta backdrop:bg-tinta/50"
    >
      <h2 id={idTitulo} className="mb-4 text-xl font-semibold">
        {titulo}
      </h2>
      {children}
    </dialog>
  )
}
