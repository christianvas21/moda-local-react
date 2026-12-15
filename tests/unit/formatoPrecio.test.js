import { describe, expect, it } from 'vitest'
import { aCentavos, formatearPrecio } from '../../src/utils/formatoPrecio.js'

describe('formatearPrecio', () => {
  it.each([
    [0, '$0.00'],
    [4500, '$45.00'],
    [125000, '$1,250.00'],
    [123456789, '$1,234,567.89'],
    [5, '$0.05'],
  ])('%i centavos → %s', (centavos, esperado) => {
    expect(formatearPrecio(centavos)).toBe(esperado)
  })

  it('rechaza valores que no son centavos enteros', () => {
    expect(() => formatearPrecio(12.5)).toThrow()
    expect(() => formatearPrecio('100')).toThrow()
    expect(() => formatearPrecio(Number.NaN)).toThrow()
  })
})

describe('aCentavos', () => {
  it('convierte dólares a centavos enteros', () => {
    expect(aCentavos(45)).toBe(4500)
    expect(aCentavos(42.5)).toBe(4250)
    expect(aCentavos(89.9)).toBe(8990)
    expect(aCentavos(1250)).toBe(125000)
  })

  it('acepta el texto numérico que puede devolver la base de datos', () => {
    expect(aCentavos('1250.00')).toBe(125000)
  })

  it('evita errores de redondeo al sumar (0.1 + 0.2)', () => {
    expect(aCentavos(0.1) + aCentavos(0.2)).toBe(30)
    expect(aCentavos(1.15)).toBe(115)
  })

  it('rechaza valores no numéricos', () => {
    expect(() => aCentavos('abc')).toThrow()
    expect(() => aCentavos(undefined)).toThrow()
  })
})
