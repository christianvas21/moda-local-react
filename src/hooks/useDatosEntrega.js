import { useCallback, useState } from 'react'
import {
  DATOS_ENTREGA_VACIOS,
  borrarDatosEntrega,
  guardarDatosEntrega,
  leerDatosEntrega,
} from '../services/almacenamientoLocal.js'

// Datos de entrega de finalizar compra (data-model.md §2 "Datos de entrega": nombreCompleto,
// telefono, direccion y referencias), guardados en sessionStorage (`moda-local:entrega:v1`):
// sobreviven a "No, volver a intentar" o a volver a iniciar sesión, pero no al cierre del navegador,
// y se borran con "Sí, ya lo envié" o al cerrar sesión (FR-021, FR-050, research.md D-14).

export function useDatosEntrega() {
  const [datos, setDatos] = useState(leerDatosEntrega)

  const cambiar = useCallback((campo, valor) => {
    setDatos((anteriores) => {
      const nuevos = { ...anteriores, [campo]: valor }
      guardarDatosEntrega(nuevos)
      return nuevos
    })
  }, [])

  const borrar = useCallback(() => {
    borrarDatosEntrega()
    setDatos({ ...DATOS_ENTREGA_VACIOS })
  }, [])

  return { datos, cambiar, borrar }
}
