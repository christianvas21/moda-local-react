import { describe, expect, it } from 'vitest'
import { estaAgotada, lineaDisponible, tallasElegibles } from '../../src/utils/disponibilidad.js'

// Regla combinada de FR-051 (data-model.md §1, tabla de las cuatro combinaciones) y
// línea "No disponible" de FR-014 / FR-055.

const talla = (nombre, disponible) => ({ talla: nombre, disponible, orden: 1 })
const prenda = (disponible, tallas) => ({ id: 'p1', disponible, tallas })

const CON_TALLAS = [talla('S', true), talla('M', false), talla('L', true)]
const SIN_TALLAS = [talla('S', false), talla('M', false)]

describe('estaAgotada (FR-051)', () => {
  it.each([
    ['dueño Disponible + alguna talla disponible', true, CON_TALLAS, false],
    ['dueño Disponible + ninguna talla disponible', true, SIN_TALLAS, true],
    ['dueño Agotado + alguna talla disponible', false, CON_TALLAS, true],
    ['dueño Agotado + ninguna talla disponible', false, SIN_TALLAS, true],
  ])('%s → agotada = %s', (_, disponible, tallas, esperado) => {
    expect(estaAgotada(prenda(disponible, tallas))).toBe(esperado)
  })

  it('sin tallas registradas cuenta como "Agotado"', () => {
    expect(estaAgotada(prenda(true, []))).toBe(true)
  })

  it('una prenda sin el dato de disponibilidad se trata como "Disponible" (valor por defecto)', () => {
    expect(estaAgotada({ tallas: CON_TALLAS })).toBe(false)
  })

  it('una prenda inexistente (null) cuenta como no disponible', () => {
    expect(estaAgotada(null)).toBe(true)
  })
})

describe('tallasElegibles (FR-051, FR-006, US6-10)', () => {
  it('prenda "Disponible": solo sus tallas disponibles, en su orden', () => {
    expect(tallasElegibles(prenda(true, CON_TALLAS)).map((t) => t.talla)).toEqual(['S', 'L'])
  })

  it('prenda marcada "Agotado" por el dueño: ninguna, aunque haya tallas disponibles', () => {
    expect(tallasElegibles(prenda(false, CON_TALLAS))).toEqual([])
  })

  it('prenda sin tallas disponibles: ninguna', () => {
    expect(tallasElegibles(prenda(true, SIN_TALLAS))).toEqual([])
  })
})

describe('lineaDisponible (FR-014, FR-055)', () => {
  const linea = (nombreTalla) => ({ prendaId: 'p1', talla: nombreTalla, cantidad: 1 })

  it('prenda "Disponible" y talla disponible → disponible', () => {
    expect(lineaDisponible(linea('S'), prenda(true, CON_TALLAS))).toBe(true)
  })

  it('prenda inactiva o borrada (no llega del catálogo) → No disponible', () => {
    expect(lineaDisponible(linea('S'), null)).toBe(false)
    expect(lineaDisponible(linea('S'), undefined)).toBe(false)
  })

  it('prenda marcada "Agotado" → No disponible aunque su talla esté disponible', () => {
    expect(lineaDisponible(linea('S'), prenda(false, CON_TALLAS))).toBe(false)
  })

  it('talla con disponible = false en una prenda "Disponible" → No disponible', () => {
    expect(lineaDisponible(linea('M'), prenda(true, CON_TALLAS))).toBe(false)
  })

  it('talla que ya no existe → No disponible', () => {
    expect(lineaDisponible(linea('XL'), prenda(true, CON_TALLAS))).toBe(false)
  })
})
