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

## 4. Flujo de envío del pedido (actualizado por CR-001, D-22)

1. El cliente pulsa "Enviar pedido por WhatsApp" con datos válidos.
2. En ese mismo clic, `whatsappService.prepararVentana()` abre una pestaña en blanco
   (`window.open('', '_blank')`) con el texto "Preparando tu pedido…" y devuelve
   `{ abrir(mensaje), cancelar() }` (el número de la tienda solo lo conoce el servicio).
3. Se comprueba la disponibilidad vigente con `catalogoService.verificarDisponibilidad(prendaIds)`
   ([base-de-datos.md](./base-de-datos.md) §3), con tiempo máximo de 8 s (FR-057).
4. Según el resultado:
   - **Todo disponible**: se guarda la marca `moda-local:pedido-pendiente:v1` (ver
     [almacenamiento-local.md](./almacenamiento-local.md)), se arma el mensaje con las líneas
     disponibles y `abrir(mensaje)` construye el enlace (§1), pone `opener = null` y navega la pestaña a `wa.me` (equivale a
     `noopener`, §1).
   - **Alguna prenda "Agotado", inactiva o sin la talla**: `cancelar()` cierra la pestaña; no se
     guarda la marca; la pantalla muestra MSJ-PEDIDO-CON-AGOTADOS junto al botón con el enlace
     "Ir al carrito"; carrito y datos de entrega se conservan.
   - **Error o tiempo agotado**: `cancelar()`; MSJ-SIN-CONEXIÓN; no se guarda la marca; carrito y
     datos de entrega se conservan.
5. Al volver a la pestaña o al abrir la tienda, si existe la marca, se muestra "¿Enviaste tu
   pedido?" (FR-028).

Ningún mensaje de pedido puede contener una prenda "Agotado" según la comprobación del paso 3
(SC-012).

## 5. Consulta de una prenda "Agotado" (CR-001)

- Si la prenda está "Agotado" (regla de [data-model.md](../data-model.md) §1), "Consultar por
  WhatsApp" abre primero el diálogo con ADVERTENCIA-CONSULTA-AGOTADO (FR-058).
- "Consultar de todos modos" abre `construirMensajeConsulta` (§3) **sin cambios** con
  `abrirWhatsApp` dentro de ese clic (§1).
- "Cancelar", Escape o tocar fuera cierran el diálogo sin abrir WhatsApp; el foco vuelve al botón.
- Si `whatsappDisponible = false`, el botón sigue desactivado con MSJ-WHATSAPP-NO-DISPONIBLE y el
  diálogo no aparece (FR-031).
