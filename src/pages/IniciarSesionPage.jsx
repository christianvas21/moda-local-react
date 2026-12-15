import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import Aviso from '../components/ui/Aviso.jsx'
import Boton from '../components/ui/Boton.jsx'
import CampoContrasena from '../components/ui/CampoContrasena.jsx'
import CampoTexto from '../components/ui/CampoTexto.jsx'
import { useSesion } from '../hooks/useSesion.jsx'
import { useTituloPagina } from '../hooks/useTituloPagina.js'
import { iniciarSesion } from '../services/authService.js'
import { rutaDeVuelta } from '../utils/rutasSeguras.js'
import { validarContrasena, validarCorreo } from '../utils/validaciones.js'

// Iniciar sesión (ruta "/iniciar-sesion"): US3-3, US3-4, US3-13 a US3-16.
// Al tener sesión vuelve a `volver` (solo rutas internas, FR-019). La navegación ocurre cuando el
// proveedor de sesión ya conoce la sesión, así la ruta protegida no la rechaza por llegar antes.

export default function IniciarSesionPage() {
  useTituloPagina('Iniciar sesión')
  const [parametros] = useSearchParams()
  const volver = parametros.get('volver')
  const destino = rutaDeVuelta(volver)
  const navegar = useNavigate()
  const { sesion, cargando } = useSesion()

  const [datos, setDatos] = useState({ correo: '', contrasena: '' })
  const [errores, setErrores] = useState({})
  const [errorServicio, setErrorServicio] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const campoCorreo = useRef(null)
  const campoContrasena = useRef(null)

  useEffect(() => {
    if (sesion) navegar(destino, { replace: true })
  }, [sesion, destino, navegar])

  const cambiar = (campo) => (evento) => {
    setDatos((anteriores) => ({ ...anteriores, [campo]: evento.target.value }))
    if (errores[campo]) setErrores((anteriores) => ({ ...anteriores, [campo]: '' }))
  }

  const enviar = async (evento) => {
    evento.preventDefault()
    const nuevos = {
      correo: validarCorreo(datos.correo),
      contrasena: validarContrasena(datos.contrasena, { exigirLargo: false }),
    }
    setErrores(nuevos)
    setErrorServicio(null)
    if (nuevos.correo) return campoCorreo.current?.focus()
    if (nuevos.contrasena) return campoContrasena.current?.focus()

    setEnviando(true)
    const resultado = await iniciarSesion(datos.correo, datos.contrasena)
    setEnviando(false)
    // Lo escrito se conserva siempre; con éxito, el efecto de arriba lleva a `destino`.
    if (resultado.error) setErrorServicio({ id: Date.now(), texto: resultado.error })
  }

  const enlaceCrearCuenta = volver ? `/crear-cuenta?volver=${encodeURIComponent(volver)}` : '/crear-cuenta'
  const vieneDeLaCompra = destino === '/finalizar-compra'

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <header>
        <h1 className="text-3xl font-semibold">Iniciar sesión</h1>
        <p className="mt-2 text-tinta-suave">
          {vieneDeLaCompra
            ? 'Inicia sesión para finalizar tu compra. Tu carrito se conserva.'
            : 'Ingresa con tu correo y contraseña.'}
        </p>
      </header>

      {errorServicio && (
        <Aviso key={errorServicio.id} tipo="error">
          {errorServicio.texto}
        </Aviso>
      )}

      <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
        <CampoTexto
          ref={campoCorreo}
          etiqueta="Correo"
          type="email"
          name="correo"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          value={datos.correo}
          onChange={cambiar('correo')}
          error={errores.correo}
        />
        <CampoContrasena
          ref={campoContrasena}
          name="contrasena"
          autoComplete="current-password"
          value={datos.contrasena}
          onChange={cambiar('contrasena')}
          error={errores.contrasena}
        />
        <Boton type="submit" anchoCompleto disabled={enviando || cargando}>
          {enviando ? 'Iniciando sesión…' : 'Iniciar sesión'}
        </Boton>
      </form>

      <p className="border-t border-borde pt-5 text-center text-tinta-suave">
        ¿No tienes cuenta?{' '}
        <Link
          to={enlaceCrearCuenta}
          className="inline-flex min-h-tactil items-center font-semibold text-acento underline underline-offset-4 hover:text-acento-oscuro"
        >
          Crear cuenta
        </Link>
      </p>
    </div>
  )
}
