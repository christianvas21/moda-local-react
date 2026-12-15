import { describe, expect, it } from 'vitest'
import {
  sinErrores,
  validarContrasena,
  validarCorreo,
  validarDatosEntrega,
  validarTelefono,
} from '../../src/utils/validaciones.js'

const entregaValida = {
  nombreCompleto: 'Ana Pérez',
  telefono: '+593 99 123 4567',
  direccion: 'Calle Peñalosa #3-2',
  referencias: '',
}

describe('validarTelefono', () => {
  it.each(['+593 99 123 4567', '099-123-4567', '1234567', '123456789012345'])('"%s" es válido', (tel) => {
    expect(validarTelefono(tel)).toBe('')
  })

  it.each(['12-34', 'abc1234567', '1234567890123456', '593+991234567', '', '   '])('"%s" no es válido', (tel) => {
    expect(validarTelefono(tel)).not.toBe('')
  })

  it('explica que debe tener entre 7 y 15 dígitos', () => {
    expect(validarTelefono('12-34')).toMatch(/entre 7 y 15 dígitos/)
  })
})

describe('validarDatosEntrega', () => {
  it('datos completos sin referencias son válidos', () => {
    expect(sinErrores(validarDatosEntrega(entregaValida))).toBe(true)
  })

  it('nombre solo con espacios no es válido', () => {
    expect(validarDatosEntrega({ ...entregaValida, nombreCompleto: '   ' })).toEqual({
      nombreCompleto: 'Escribe tu nombre completo.',
    })
  })

  it('marca cada campo obligatorio vacío', () => {
    expect(Object.keys(validarDatosEntrega({}))).toEqual(['nombreCompleto', 'telefono', 'direccion'])
  })

  it('acepta cualquier dirección (sin restringir zonas)', () => {
    expect(sinErrores(validarDatosEntrega({ ...entregaValida, direccion: 'Km 12 vía a la costa' }))).toBe(true)
  })
})

describe('validarContrasena', () => {
  it('7 caracteres no es válida al crear cuenta', () => {
    expect(validarContrasena('1234567')).toBe('La contraseña debe tener al menos 8 caracteres.')
  })

  it('8 caracteres es válida', () => {
    expect(validarContrasena('12345678')).toBe('')
  })

  it('al iniciar sesión solo se exige que no esté vacía', () => {
    expect(validarContrasena('123', { exigirLargo: false })).toBe('')
    expect(validarContrasena('', { exigirLargo: false })).toBe('Escribe tu contraseña.')
  })
})

describe('validarCorreo', () => {
  it.each(['ana@correo.com', ' ana.perez@mi-sitio.com.ec '])('"%s" es válido', (c) => {
    expect(validarCorreo(c)).toBe('')
  })

  it.each(['', 'ana', 'ana@correo', 'ana @correo.com'])('"%s" no es válido', (c) => {
    expect(validarCorreo(c)).not.toBe('')
  })
})
