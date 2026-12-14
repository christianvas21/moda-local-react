# Contrato: Mensajes y enlaces de WhatsApp

**Feature**: [spec.md](../spec.md) (Textos fijos: PLANTILLA-PEDIDO, PLANTILLA-CONSULTA)

Funciones puras en `src/utils/mensajesWhatsapp.js`; la apertura del enlace vive en
`src/services/whatsappService.js`.

## 1. Enlace

```text
https://wa.me/{numero}?text={encodeURIComponent(mensaje)}
```

- `{numero}`: `VITE_WHATSAPP_TIENDA` sin `+`, espacios ni guiones; debe quedar con 8 a 15 dígitos
  (formato internacional con código de país). Si queda vacío o inválido →
  `whatsappDisponible = false`, botones desactivados y MSJ-WHATSAPP-NO-DISPONIBLE (FR-031, US5-4).
- `encodeURIComponent` codifica acentos, ñ, `#`, `&`, `/`, `—` y saltos de línea (`\n` → `%0A`)
  (FR-026, US3-20).
- Se abre con `window.open(url, '_blank', 'noopener')` dentro del mismo evento de clic.

## 2. `construirMensajePedido(lineas, entrega)` → `string`

Entrada: líneas disponibles del carrito `{ nombre, talla, cantidad, subtotalCentavos }`, total en
centavos y datos de entrega `{ nombreCompleto, telefono, direccion, referencias }`.

Salida exacta (saltos de línea `\n`; línea "Referencias" solo si `referencias` no está vacío tras
quitar espacios de los extremos; las referencias conservan sus saltos de línea):

```text
Hola, Moda Local. Quiero hacer este pedido:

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
El costo de envío se coordina por WhatsApp y se paga en efectivo al recibir.
```

Invariantes (pruebas unitarias, SC-004 y SC-005):

- Una línea numerada por cada línea disponible del carrito, en el mismo orden.
- Montos con `formatearPrecio`; `Total` = suma exacta de los subtotales en centavos.
- Siempre contiene LÍNEA-PAGO y AVISO-ENVÍO tal como están en la spec.
- Los textos del cliente se copian sin alterar (solo se quitan espacios de los extremos).

## 3. `construirMensajeConsulta(prenda, talla, urlDetalle)` → `string`

```text
Hola, Moda Local. Quiero consultar por esta prenda: Vestido floral — $65.00 — Talla: S — Código: VES-002 — https://{dominio}/prenda/VES-002
```

- Sin talla elegida se omite el tramo `— Talla: {talla}` (US5-2).
- `urlDetalle` = `window.location.origin + '/prenda/' + codigo` (FR-030).

## 4. Flujo de envío del pedido

1. El cliente pulsa "Enviar pedido por WhatsApp" con datos válidos.
2. Se guarda la marca `moda-local:pedido-pendiente:v1` (ver
   [almacenamiento-local.md](./almacenamiento-local.md)).
3. Se abre el enlace.
4. Al volver a la pestaña o al abrir la tienda, si existe la marca, se muestra "¿Enviaste tu
   pedido?" (FR-028).
