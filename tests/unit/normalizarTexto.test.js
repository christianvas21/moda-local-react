import { describe, expect, it } from 'vitest'
import { normalizarTexto } from '../../src/utils/normalizarTexto.js'

describe('normalizarTexto', () => {
  it('ignora mayúsculas y acentos: "Café", "CAFÉ" y "cafe" son iguales', () => {
    expect(normalizarTexto('Café')).toBe('cafe')
    expect(normalizarTexto('CAFÉ')).toBe('cafe')
    expect(normalizarTexto('cafe')).toBe('cafe')
  })

  it('convierte la ñ en n', () => {
    expect(normalizarTexto('Peñalosa')).toBe('penalosa')
  })

  it('quita espacios de los extremos', () => {
    expect(normalizarTexto('  Lino  ')).toBe('lino')
  })

  it('devuelve texto vacío para valores que no son texto', () => {
    expect(normalizarTexto(undefined)).toBe('')
    expect(normalizarTexto(null)).toBe('')
  })
})
