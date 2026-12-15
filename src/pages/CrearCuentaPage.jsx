import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import Aviso from '../components/ui/Aviso.jsx'
import Boton from '../components/ui/Boton.jsx'
import CampoContrasena from '../components/ui/CampoContrasena.jsx'
import CampoTexto from '../components/ui/CampoTexto.jsx'
import { useSesion } from '../hooks/useSesion.jsx'
import { useTituloPagina } from '../hooks/useTituloPagina.js'
import { crearCuenta, TIPOS_ERROR } from '../services/authService.js'
import { rutaDeVuelta } from '../utils/rutasSeguras.js'
import { LARGO_MINIMO_CONTRASENA, validarContrasena, validarCorreo } from '../utils/validaciones.js'

// Crear cuenta (ruta "/crear-cuenta"): alta mínima con correo y contraseña, sin confirmar el correo
// y con la sesión iniciada al terminar (FR-022, US3-10 a US3-12, US3-14 a US3-16).

export default function CrearCuentaPage() {
  useTituloPagina('Crear cuenta')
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
    const nuevos = { correo: validarCorreo(datos.correo), contrasena: validarContrasena(datos.contrasena) }
    setErrores(nuevos)
    setErrorServicio(null)
    if (nuevos.correo) return campoCorreo.current?.focus()
    if (nuevos.contrasena) return campoContrasena.current?.focus()

    setEnviando(true)
    const resultado = await crearCuenta(datos.correo, datos.contrasena)
    setEnviando(false)
    if (resultado.error) {
      setErrorServicio({ id: Date.now(), texto: resultado.error, tipo: resultado.tipoError })
    }
  }

  const enlaceIniciarSesion = volver ? `/iniciar-sesion?volver=${encodeURIComponent(volver)}` : '/iniciar-sesion'
  const claseEnlace =
    'inline-flex min-h-tactil items-center font-semibold text-acento underline underline-offset-4 hover:text-acento-oscuro'

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <header>
        <h1 className="text-3xl font-semibold">Crear cuenta</h1>
        <p className="mt-2 text-tinta-suave">
          Solo necesitas tu correo y una contraseña. Tu carrito se conserva.
        </p>
      </header>

      {errorServicio && (
        <Aviso key={errorServicio.id} tipo="error">
          {errorServicio.texto}{' '}
          {(errorServicio.tipo === TIPOS_ERROR.yaExiste || errorServicio.tipo === TIPOS_ERROR.otro) && (
            <Link to={enlaceIniciarSesion} className="font-semibold underline underline-offset-4">
              Ir a iniciar sesión
            </Link>
          )}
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
          autoComplete="new-password"
          ayuda={`Al menos ${LARGO_MINIMO_CONTRASENA} caracteres.`}
          value={datos.contrasena}
          onChange={cambiar('contrasena')}
          error={errores.contrasena}
        />
        <Boton type="submit" anchoCompleto disabled={enviando || cargando}>
          {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
        </Boton>
      </form>

      <p className="border-t border-borde pt-5 text-center text-tinta-suave">
        ¿Ya tienes cuenta?{' '}
        <Link to={enlaceIniciarSesion} className={claseEnlace}>
          Iniciar sesión
        </Link>
      </p>
    </div>
  )
}
