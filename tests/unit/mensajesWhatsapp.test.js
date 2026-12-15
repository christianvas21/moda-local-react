import { describe, expect, it } from 'vitest'
import { calcularResumen } from '../../src/utils/carrito.js'
import {
  construirEnlaceWhatsApp,
  construirMensajeConsulta,
  construirMensajePedido,
  numeroWhatsAppValido,
} from '../../src/utils/mensajesWhatsapp.js'
import { AVISO_ENVIO, LINEA_PAGO } from '../../src/utils/textosFijos.js'

// Ejemplo de contracts/whatsapp.md §2, copiado carácter por carácter.
const EJEMPLO = `Hola, Moda Local. Quiero hacer este pedido:

1. Camisa de lino blanca — Talla M — Cantidad 2 — Subtotal $50.00
2. Vestido floral — Talla S — Cantidad 1 — Subtotal $65.00

Total: $115.00 (no incluye envío)

Datos de entrega:
Nombre: Ana Pérez
Teléfono: +593 99 123 4567
Dirección: Calle Peñalosa #3-2, frente a la panadería
Referencias: Casa azul
Timbre 2

Forma de pago: efectivo contra entrega
El costo de envío se coordina por WhatsApp y se paga en efectivo al recibir.`

const lineas = [
  { nombre: 'Camisa de lino blanca', talla: 'M', cantidad: 2, subtotalCentavos: 5000 },
  { nombre: 'Vestido floral', talla: 'S', cantidad: 1, subtotalCentavos: 6500 },
]
const entrega = {
  nombreCompleto: 'Ana Pérez',
  telefono: '+593 99 123 4567',
  direccion: 'Calle Peñalosa #3-2, frente a la panadería',
  referencias: 'Casa azul\nTimbre 2',
}

describe('construirMensajePedido', () => {
  it('reproduce el ejemplo del contrato carácter por carácter', () => {
    expect(construirMensajePedido(lineas, 11500, entrega)).toBe(EJEMPLO)
  })

  it('sin referencias omite la línea', () => {
    const mensaje = construirMensajePedido(lineas, 11500, { ...entrega, referencias: '  \n ' })
    expect(mensaje).not.toContain('Referencias:')
    expect(mensaje).toContain('Dirección: Calle Peñalosa #3-2, frente a la panadería\n\nForma de pago')
  })

  it('quita solo los espacios de los extremos de lo que escribió el cliente', () => {
    const mensaje = construirMensajePedido(lineas, 11500, { ...entrega, nombreCompleto: '  Ana  Pérez ' })
    expect(mensaje).toContain('Nombre: Ana  Pérez\n')
  })

  it('el total es la suma exacta de los subtotales del carrito', () => {
    const catalogo = [
      { id: 'a', nombre: 'Vestido de gala bordado', precioCentavos: 125000, tallas: [{ talla: 'M', disponible: true }] },
      { id: 'b', nombre: 'Camisa', precioCentavos: 1999, tallas: [{ talla: 'S', disponible: true }] },
    ]
    const resumen = calcularResumen(
      [
        { prendaId: 'a', codigo: 'VES-002', talla: 'M', cantidad: 2, precioAlAgregarCentavos: 125000 },
        { prendaId: 'b', codigo: 'CAM-009', talla: 'S', cantidad: 3, precioAlAgregarCentavos: 1999 },
      ],
      catalogo,
    )
    const mensaje = construirMensajePedido(
      resumen.lineas.map((l) => ({ ...l, nombre: l.prenda.nombre })),
      resumen.totalCentavos,
      entrega,
    )
    expect(mensaje).toContain('1. Vestido de gala bordado — Talla M — Cantidad 2 — Subtotal $2,500.00')
    expect(mensaje).toContain('2. Camisa — Talla S — Cantidad 3 — Subtotal $59.97')
    expect(mensaje).toContain('Total: $2,559.97 (no incluye envío)')
  })

  it('rechaza un total que no coincide con los subtotales', () => {
    expect(() => construirMensajePedido(lineas, 11000, entrega)).toThrow()
  })
})

// Pago en efectivo y envío en el mensaje (FR-035, FR-040, US4-4, US4-6, SC-006).
describe('construirMensajePedido: forma de pago y envío', () => {
  const casos = {
    'con referencias': entrega,
    'sin referencias': { ...entrega, referencias: '' },
    'con una sola línea': entrega,
  }

  for (const [nombre, datos] of Object.entries(casos)) {
    it(`incluye LÍNEA-PAGO y AVISO-ENVÍO de textosFijos (${nombre})`, () => {
      const lineasCaso = nombre === 'con una sola línea' ? lineas.slice(0, 1) : lineas
      const total = lineasCaso.reduce((t, l) => t + l.subtotalCentavos, 0)
      const renglones = construirMensajePedido(lineasCaso, total, datos).split('\n')
      expect(renglones).toContain(LINEA_PAGO)
      expect(renglones).toContain(AVISO_ENVIO)
      // Cierran el mensaje, en ese orden.
      expect(renglones.slice(-2)).toEqual([LINEA_PAGO, AVISO_ENVIO])
    })
  }

  it('el total indica "(no incluye envío)" y no suma ningún costo de envío', () => {
    const mensaje = construirMensajePedido(lineas, 11500, entrega)
    expect(mensaje).toMatch(/^Total: \$115\.00 \(no incluye envío\)$/m)
    expect(mensaje.match(/^Total: /gm)).toHaveLength(1)
  })

  it('no menciona tarjetas ni pagos en línea', () => {
    const mensaje = construirMensajePedido(lineas, 11500, entrega).toLowerCase()
    expect(mensaje).not.toMatch(/tarjeta|en línea|transferencia/)
  })
})

describe('construirEnlaceWhatsApp', () => {
  const enlace = construirEnlaceWhatsApp('+593 99-123-4567', EJEMPLO)

  it('usa wa.me con el número solo en dígitos', () => {
    expect(enlace.startsWith('https://wa.me/593991234567?text=')).toBe(true)
  })

  it('codifica "Peñalosa #3-2", & y los saltos de línea', () => {
    expect(enlace).toContain('Pe%C3%B1alosa%20%233-2')
    expect(enlace).toContain('%0A')
    expect(enlace).not.toMatch(/[\n #&]/)
    expect(construirEnlaceWhatsApp('593991234567', 'A & B')).toBe('https://wa.me/593991234567?text=A%20%26%20B')
  })

  it('al decodificar se recupera el mensaje exacto', () => {
    expect(decodeURIComponent(new URL(enlace).search.slice('?text='.length))).toBe(EJEMPLO)
  })
})

describe('numeroWhatsAppValido', () => {
  it.each(['+593 99 123 4567', '593991234567', '12345678', '123456789012345'])('"%s" es válido', (n) => {
    expect(numeroWhatsAppValido(n)).toBe(true)
  })

  it.each(['', undefined, '1234567', '1234567890123456', '+593 (99) 123', 'abc12345678'])('%s no es válido', (n) => {
    expect(numeroWhatsAppValido(n)).toBe(false)
  })
})

// PLANTILLA-CONSULTA (contracts/whatsapp.md §3, FR-030, US5-1, US5-2).
describe('construirMensajeConsulta', () => {
  const vestido = { nombre: 'Vestido floral', precioCentavos: 6500, codigo: 'VES-002' }
  const url = 'https://modalocal.example/prenda/VES-002'

  it('con talla reproduce el ejemplo del contrato', () => {
    expect(construirMensajeConsulta(vestido, 'S', url)).toBe(
      'Hola, Moda Local. Quiero consultar por esta prenda: Vestido floral — $65.00 — Talla: S — Código: VES-002 — https://modalocal.example/prenda/VES-002',
    )
  })

  it('sin talla omite el tramo de talla', () => {
    for (const talla of [undefined, '', '   ']) {
      const mensaje = construirMensajeConsulta(vestido, talla, url)
      expect(mensaje).toBe(
        'Hola, Moda Local. Quiero consultar por esta prenda: Vestido floral — $65.00 — Código: VES-002 — https://modalocal.example/prenda/VES-002',
      )
      expect(mensaje).not.toContain('Talla')
    }
  })

  it('termina con el enlace /prenda/{código} y usa el formato de dólares', () => {
    const mensaje = construirMensajeConsulta({ ...vestido, precioCentavos: 125000 }, 'M', url)
    expect(mensaje).toContain('— $1,250.00 —')
    expect(mensaje.endsWith('/prenda/VES-002')).toBe(true)
  })

  it('el enlace de WhatsApp conserva el mensaje al decodificarlo', () => {
    const mensaje = construirMensajeConsulta({ ...vestido, nombre: 'Chaqueta color café' }, '38', url)
    const enlace = construirEnlaceWhatsApp('+593 99 123 4567', mensaje)
    expect(decodeURIComponent(enlace.split('?text=')[1])).toBe(mensaje)
  })
})
