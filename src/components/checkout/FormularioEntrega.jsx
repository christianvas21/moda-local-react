import { forwardRef, useImperativeHandle, useRef } from 'react'
import CampoTexto from '../ui/CampoTexto.jsx'

// Datos de entrega de finalizar compra (FR-024, US3-5, US3-18): nombre completo, teléfono y
// dirección obligatorios; referencias opcionales en varias líneas. La dirección es texto libre.
// Los errores llegan de validarDatosEntrega al confirmar. `enfocarPrimerError()` lleva el foco al
// primer campo con error.

const ORDEN = ['nombreCompleto', 'telefono', 'direccion', 'referencias']

const FormularioEntrega = forwardRef(function FormularioEntrega({ datos, errores = {}, onCambiar }, referencia) {
  const campos = useRef({})

  useImperativeHandle(referencia, () => ({
    enfocarPrimerError(erroresActuales = errores) {
      const primero = ORDEN.find((campo) => erroresActuales[campo])
      if (primero) campos.current[primero]?.focus()
    },
  }))

  const propiedades = (campo) => ({
    ref: (elemento) => {
      campos.current[campo] = elemento
    },
    name: campo,
    value: datos[campo],
    onChange: (evento) => onCambiar(campo, evento.target.value),
    error: errores[campo],
  })

  return (
    <fieldset className="flex flex-col gap-5">
      <legend className="mb-4 text-xl font-semibold">Datos de entrega</legend>
      <CampoTexto etiqueta="Nombre completo" autoComplete="name" {...propiedades('nombreCompleto')} />
      <CampoTexto
        etiqueta="Teléfono"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        ayuda="Entre 7 y 15 dígitos. Puede empezar con + y llevar espacios o guiones."
        {...propiedades('telefono')}
      />
      <CampoTexto etiqueta="Dirección de entrega" autoComplete="street-address" {...propiedades('direccion')} />
      <CampoTexto
        etiqueta="Referencias o indicaciones"
        opcional
        multilinea
        rows={3}
        ayuda="Por ejemplo: casa azul, timbre 2."
        {...propiedades('referencias')}
      />
    </fieldset>
  )
})

export default FormularioEntrega
