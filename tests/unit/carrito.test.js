import { describe, expect, it } from 'vitest'
import {
  agregarLinea,
  calcularResumen,
  cambiarCantidad,
  contarPrendas,
  quitarLinea,
  vaciar,
} from '../../src/utils/carrito.js'
import { MSJ_CARRITO_LLENO, MSJ_MAX_CANTIDAD } from '../../src/utils/textosFijos.js'

const camisa = { prendaId: 'p-camisa', codigo: 'CAM-001', precioCentavos: 3500 }
const vestido = { prendaId: 'p-vestido', codigo: 'VES-002', precioCentavos: 125000 }

const agregar = (lineas, prenda, talla, cantidad) => agregarLinea(lineas, { ...prenda, talla, cantidad })

describe('agregarLinea', () => {
  it('agrega una línea nueva con el precio del momento', () => {
    const { lineas, agregada, aviso } = agregar([], camisa, 'M', 2)
    expect(agregada).toBe(true)
    expect(aviso).toBeNull()
    expect(lineas).toEqual([
      { prendaId: 'p-camisa', codigo: 'CAM-001', talla: 'M', cantidad: 2, precioAlAgregarCentavos: 3500 },
    ])
  })

  it('agrupa la misma prenda y talla en una sola línea', () => {
    let { lineas } = agregar([], camisa, 'M', 2)
    ;({ lineas } = agregar(lineas, camisa, 'M', 3))
    expect(lineas).toHaveLength(1)
    expect(lineas[0].cantidad).toBe(5)
  })

  it('separa la misma prenda en tallas distintas', () => {
    let { lineas } = agregar([], camisa, 'S', 1)
    ;({ lineas } = agregar(lineas, camisa, 'L', 1))
    expect(lineas.map((l) => l.talla)).toEqual(['S', 'L'])
  })

  it('8 + 2 = 10 sin aviso', () => {
    const { lineas, aviso } = agregar(agregar([], camisa, 'M', 8).lineas, camisa, 'M', 2)
    expect(lineas[0].cantidad).toBe(10)
    expect(aviso).toBeNull()
  })

  it('8 + 3 queda en 10 con MSJ-MAX-CANTIDAD', () => {
    const { lineas, aviso } = agregar(agregar([], camisa, 'M', 8).lineas, camisa, 'M', 3)
    expect(lineas[0].cantidad).toBe(10)
    expect(aviso).toBe(MSJ_MAX_CANTIDAD)
  })

  it('con la línea ya en 10 no agrega nada y avisa', () => {
    const { lineas, agregada, aviso } = agregar(agregar([], camisa, 'M', 10).lineas, camisa, 'M', 1)
    expect(lineas[0].cantidad).toBe(10)
    expect(agregada).toBe(false)
    expect(aviso).toBe(MSJ_MAX_CANTIDAD)
  })

  it('rechaza la línea 21 con MSJ-CARRITO-LLENO sin perder las 20 anteriores', () => {
    let lineas = []
    for (let i = 0; i < 20; i++) {
      lineas = agregar(lineas, { ...camisa, prendaId: `p-${i}` }, 'M', 1).lineas
    }
    const resultado = agregar(lineas, vestido, 'S', 1)
    expect(resultado.agregada).toBe(false)
    expect(resultado.aviso).toBe(MSJ_CARRITO_LLENO)
    expect(resultado.lineas).toBe(lineas)
    expect(resultado.lineas).toHaveLength(20)
  })

  it('con 20 líneas todavía permite sumar a una línea existente', () => {
    let lineas = []
    for (let i = 0; i < 20; i++) {
      lineas = agregar(lineas, { ...camisa, prendaId: `p-${i}` }, 'M', 1).lineas
    }
    const resultado = agregar(lineas, { ...camisa, prendaId: 'p-0' }, 'M', 2)
    expect(resultado.agregada).toBe(true)
    expect(resultado.lineas[0].cantidad).toBe(3)
  })

  it('no modifica la lista recibida', () => {
    const original = agregar([], camisa, 'M', 1).lineas
    const copia = structuredClone(original)
    agregar(original, camisa, 'M', 4)
    expect(original).toEqual(copia)
  })
})

describe('cambiarCantidad', () => {
  const base = agregar([], camisa, 'M', 5).lineas

  it.each([
    [7, 7],
    [0, 1],
    [-3, 1],
    [11, 10],
    [99, 10],
  ])('pedir %i deja %i', (pedida, esperada) => {
    expect(cambiarCantidad(base, 'p-camisa', 'M', pedida)[0].cantidad).toBe(esperada)
  })
})

describe('quitarLinea y vaciar', () => {
  it('quita solo la línea indicada', () => {
    let { lineas } = agregar([], camisa, 'S', 1)
    ;({ lineas } = agregar(lineas, camisa, 'L', 2))
    expect(quitarLinea(lineas, 'p-camisa', 'S')).toEqual([lineas[1]])
  })

  it('vaciar deja el carrito sin líneas', () => {
    expect(vaciar()).toEqual([])
  })

  it('contarPrendas suma cantidades', () => {
    let { lineas } = agregar([], camisa, 'S', 2)
    ;({ lineas } = agregar(lineas, vestido, 'M', 3))
    expect(contarPrendas(lineas)).toBe(5)
  })
})

describe('calcularResumen', () => {
  const catalogo = [
    {
      id: 'p-camisa',
      precioCentavos: 3500,
      tallas: [
        { talla: 'S', disponible: true },
        { talla: 'L', disponible: false },
      ],
    },
    { id: 'p-vestido', precioCentavos: 125000, tallas: [{ talla: 'M', disponible: true }] },
    { id: 'p-pantalon', precioCentavos: 4500, tallas: [{ talla: '32', disponible: true }] },
  ]

  const linea = (prendaId, talla, cantidad, precioAlAgregarCentavos) => ({
    prendaId,
    codigo: 'X',
    talla,
    cantidad,
    precioAlAgregarCentavos,
  })

  it('calcula subtotales y total exactos en centavos', () => {
    const resumen = calcularResumen(
      [linea('p-camisa', 'S', 3, 3500), linea('p-vestido', 'M', 2, 125000)],
      catalogo,
    )
    expect(resumen.lineas.map((l) => l.subtotalCentavos)).toEqual([10500, 250000])
    expect(resumen.totalCentavos).toBe(260500)
    expect(resumen.cantidadPrendas).toBe(5)
    expect(resumen.hayNoDisponibles).toBe(false)
  })

  it('marca "No disponible" la prenda inactiva y la talla agotada, y las deja fuera del total', () => {
    const resumen = calcularResumen(
      [
        linea('p-camisa', 'S', 1, 3500),
        linea('p-camisa', 'L', 2, 3500), // talla ya no disponible
        linea('p-borrada', 'M', 1, 2000), // prenda inactiva o eliminada
        linea('p-vestido', 'XS', 1, 125000), // talla que ya no existe
      ],
      catalogo,
    )
    expect(resumen.lineas.map((l) => l.disponible)).toEqual([true, false, false, false])
    expect(resumen.lineas[1].subtotalCentavos).toBeNull()
    expect(resumen.lineas[2].prenda).toBeNull()
    expect(resumen.totalCentavos).toBe(3500)
    expect(resumen.hayNoDisponibles).toBe(true)
  })

  it('usa el precio vigente y detecta el cambio de $40.00 a $45.00', () => {
    const resumen = calcularResumen([linea('p-pantalon', '32', 2, 4000)], catalogo)
    const [l] = resumen.lineas
    expect(l.precioUnitarioCentavos).toBe(4500)
    expect(l.subtotalCentavos).toBe(9000)
    expect(l.precioCambio).toEqual({ antesCentavos: 4000, ahoraCentavos: 4500 })
    expect(resumen.totalCentavos).toBe(9000)
  })

  it('sin cambio de precio no hay aviso', () => {
    expect(calcularResumen([linea('p-pantalon', '32', 1, 4500)], catalogo).lineas[0].precioCambio).toBeNull()
  })

  it('suma sin errores de redondeo (10 × $0.10 + 10 × $0.20)', () => {
    const baratos = [
      { id: 'a', precioCentavos: 10, tallas: [{ talla: 'U', disponible: true }] },
      { id: 'b', precioCentavos: 20, tallas: [{ talla: 'U', disponible: true }] },
    ]
    const resumen = calcularResumen([linea('a', 'U', 10, 10), linea('b', 'U', 10, 20)], baratos)
    expect(resumen.totalCentavos).toBe(300)
  })

  it('carrito vacío', () => {
    expect(calcularResumen([], catalogo)).toMatchObject({ vacio: true, totalCentavos: 0, cantidadPrendas: 0 })
  })

  // CR-001 (FR-055, US6-5, US6-8)
  describe('prenda marcada "Agotado" por el dueño', () => {
    const chaqueta = (disponible, precioCentavos = 7200) => ({
      id: 'p-chaqueta',
      precioCentavos,
      disponible,
      tallas: [{ talla: 'M', disponible: true }],
    })

    it('su línea queda "No disponible" y fuera del total aunque la talla esté disponible (US6-5)', () => {
      const resumen = calcularResumen(
        [linea('p-camisa', 'S', 1, 3500), linea('p-chaqueta', 'M', 2, 7200)],
        [...catalogo, chaqueta(false)],
      )
      expect(resumen.lineas.map((l) => l.disponible)).toEqual([true, false])
      expect(resumen.lineas[1].subtotalCentavos).toBeNull()
      expect(resumen.lineas[1].precioCambio).toBeNull()
      expect(resumen.totalCentavos).toBe(3500)
      expect(resumen.cantidadPrendas).toBe(1)
      expect(resumen.hayNoDisponibles).toBe(true)
    })

    it('al volver a "Disponible" la línea cuenta otra vez, con el precio vigente y su aviso (US6-8)', () => {
      const lineas = [linea('p-chaqueta', 'M', 2, 7200)]
      expect(calcularResumen(lineas, [chaqueta(false)]).totalCentavos).toBe(0)

      const resumen = calcularResumen(lineas, [chaqueta(true, 8000)])
      expect(resumen.lineas[0].disponible).toBe(true)
      expect(resumen.lineas[0].subtotalCentavos).toBe(16000)
      expect(resumen.lineas[0].precioCambio).toEqual({ antesCentavos: 7200, ahoraCentavos: 8000 })
      expect(resumen.totalCentavos).toBe(16000)
      expect(resumen.hayNoDisponibles).toBe(false)
    })
  })
})
