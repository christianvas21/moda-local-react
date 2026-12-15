# Contrato: Almacenamiento en el navegador

**Feature**: [spec.md](../spec.md) | **Modelo**: [data-model.md](../data-model.md)

Único módulo que toca el almacenamiento: `src/services/almacenamientoLocal.js`. Todas las claves
empiezan con `moda-local:` y terminan en una versión (`:v1`) para poder cambiar el formato sin
romper datos guardados.

| Clave | Dónde | Contenido | Se crea | Se borra |
|-------|-------|-----------|---------|----------|
| `moda-local:carrito:v1` | `localStorage` | `{ "lineas": [ { "prendaId", "codigo", "talla", "cantidad", "precioAlAgregarCentavos" } ] }` | Al agregar la primera prenda | Al quedar vacío o con "Sí, ya lo envié" |
| `moda-local:pedido-pendiente:v1` | `localStorage` | `{ "abiertoEn": "2026-12-14T15:30:00.000Z" }` | Justo antes de abrir WhatsApp con el pedido, solo si pasa la comprobación de disponibilidad (CR-001, FR-057) | Al responder "Sí, ya lo envié" o "No, volver a intentar" |
| `moda-local:entrega:v1` | `sessionStorage` | `{ "nombreCompleto", "telefono", "direccion", "referencias" }` | Al escribir en finalizar compra | "Sí, ya lo envié", cerrar sesión o cerrar el navegador |
| (claves de Supabase `sb-*`) | `localStorage` | Sesión del cliente, la gestiona la librería | Al iniciar sesión o crear cuenta | Al cerrar sesión |

## Reglas

- Lectura tolerante: si el contenido no es JSON válido o no cumple el formato, se descarta y se
  usa el valor vacío; la tienda nunca se rompe por datos guardados corruptos.
- Al leer el carrito se descartan líneas con `cantidad` fuera de 1–10 y se recorta a 20 líneas.
- El carrito no se toca al iniciar o cerrar sesión (FR-013); los datos de entrega sí se borran al
  cerrar sesión (FR-021).
- Ningún dato de estas claves se envía a la base de datos (FR-023).
- Si el navegador no permite guardar (modo privado estricto), la tienda sigue funcionando en
  memoria durante la visita.
