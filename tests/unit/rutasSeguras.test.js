import { describe, expect, it } from 'vitest'
import { rutaDeVuelta } from '../../src/utils/rutasSeguras.js'

describe('rutaDeVuelta', () => {
  it.each(['/finalizar-compra', '/', '/?categoria=vestidos&q=lino', '/prenda/CAM-001'])('"%s" se conserva', (ruta) => {
    expect(rutaDeVuelta(ruta)).toBe(ruta)
  })

  it.each(['https://otro.sitio', '//otro.sitio', '/\\otro.sitio', '', 'finalizar-compra', 'javascript:alert(1)', null, undefined])(
    '%s → "/"',
    (valor) => {
      expect(rutaDeVuelta(valor)).toBe('/')
    },
  )
})
