# Data Model: Tienda Moda Local v2

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-14 (actualizado
2026-12-15 por CR-001: `prendas.disponible` y regla combinada "Agotado")

Hay dos lugares donde viven datos:

1. **Base de datos (Supabase / PostgreSQL)**: catálogo administrado por el dueño. Los clientes solo
   lo leen (FR-041). Las cuentas de clientes las gestiona el servicio de autenticación
   (`auth.users`), sin tablas propias.
2. **Navegador del cliente**: carrito, pregunta pendiente y datos de entrega. Nunca se envían a la
   base (FR-023). Formato exacto en [contracts/almacenamiento-local.md](./contracts/almacenamiento-local.md).

---

## 1. Base de datos

```text
categorias 1 ──── * prendas 1 ──── * tallas_prenda
```

### `categorias`

| Campo | Tipo | Reglas |
|-------|------|--------|
| `id` | `smallint` identidad | Clave primaria. |
| `nombre` | `text` | Obligatorio, único. Valores iniciales: Camisas, Pantalones, Vestidos, Chaquetas, Zapatos (FR-002). |
| `slug` | `text` | Obligatorio, único, minúsculas sin acentos (`camisas`); se usa en el filtro. |
| `orden` | `smallint` | Obligatorio; orden de aparición del filtro. |

### `prendas`

| Campo | Tipo | Reglas |
|-------|------|--------|
| `id` | `uuid` | Clave primaria, `gen_random_uuid()`. |
| `codigo` | `text` | Obligatorio, único; formato `^[A-Z]{3}-[0-9]{3}$` (ej. `CAM-001`). Se muestra en el detalle, forma la URL `/prenda/:codigo` y va en la consulta por WhatsApp (FR-006, FR-030). |
| `nombre` | `text` | Obligatorio, 1–120 caracteres. |
| `descripcion` | `text` | Obligatorio (puede ser corta). |
| `precio` | `numeric(10,2)` | Obligatorio, `> 0`. En dólares (FR-007). |
| `foto_url` | `text` | Opcional. URL pública del bucket `prendas`; vacía → imagen de reemplazo (Edge Cases). |
| `categoria_id` | `smallint` | Obligatorio, referencia a `categorias.id` (`ON DELETE RESTRICT`). |
| `activa` | `boolean` | Obligatorio, por defecto `true`. Si es `false`, ningún cliente puede leerla (FR-008, FR-041). |
| `creada_en` | `timestamptz` | Obligatorio, por defecto `now()`. Define el orden del catálogo, de la más reciente a la más antigua (FR-001). |
| `disponible` | `boolean` | **CR-001.** Obligatorio, por defecto `true`. `false` = el dueño la marcó "Agotado" (FR-051, R-003). Las prendas existentes quedan en `true` al agregarse la columna. No cambia la visibilidad: una prenda activa con `disponible = false` se ve, pero no se puede pedir (FR-052). Se agrega en la migración `20261215000100_disponibilidad_prendas.sql` (D-19). |

Índices: `prendas (activa, creada_en desc)` para la consulta del catálogo; único en `codigo`.

### `tallas_prenda`

| Campo | Tipo | Reglas |
|-------|------|--------|
| `id` | `bigint` identidad | Clave primaria. |
| `prenda_id` | `uuid` | Obligatorio, referencia a `prendas.id` (`ON DELETE CASCADE`). |
| `talla` | `text` | Obligatorio, 1–10 caracteres, texto libre (S, M, 38…); cada prenda define las suyas (exclusión "tallas por categoría"). |
| `disponible` | `boolean` | Obligatorio, por defecto `true`. El dueño la pone en `false` cuando se agota. |
| `orden` | `smallint` | Obligatorio; orden en el selector de tallas. |

Restricción única: `(prenda_id, talla)`.

### Reglas derivadas (calculadas en el navegador)

Las calcula `src/utils/disponibilidad.js` (D-21), una sola vez para todas las pantallas.

- **Prenda "Agotado"** (CR-001, FR-051): prenda activa con `prendas.disponible = false` **o** sin
  ninguna fila de `tallas_prenda` con `disponible = true`. En otro caso es "Disponible".

  | `prendas.disponible` | ¿Alguna talla disponible? | Estado para el cliente | Tallas elegibles |
  |----------------------|---------------------------|------------------------|------------------|
  | `true` | sí | Disponible | solo las disponibles |
  | `true` | no | Agotado | ninguna |
  | `false` | sí | Agotado | ninguna |
  | `false` | no | Agotado | ninguna |

  Una prenda "Agotado" muestra ETIQUETA-AGOTADO, sus tallas y la cantidad deshabilitadas y no se
  puede agregar al carrito (FR-054).
- **Línea "No disponible"**: línea del carrito cuya prenda ya no se puede leer (inactiva o borrada),
  está "Agotado" (FR-055) o cuya talla no existe o tiene `disponible = false` (FR-014, FR-029). Si
  la prenda vuelve a estar disponible, la línea vuelve al total con el precio vigente y el aviso
  "El precio cambió" si corresponde (FR-055).

### Acceso (RLS)

Resumen; detalle y SQL esperado en [contracts/base-de-datos.md](./contracts/base-de-datos.md).

| Tabla | `SELECT` (anon y authenticated) | `INSERT` / `UPDATE` / `DELETE` |
|-------|----------------------------------|--------------------------------|
| `categorias` | Todas las filas | Denegado (sin política, privilegios revocados) |
| `prendas` | Solo `activa = true` (incluye la columna `disponible`; **no** filtra por ella, FR-052) | Denegado, también para `disponible` (D-20) |
| `tallas_prenda` | Solo si su prenda está activa | Denegado |

### Ciclo de vida de una prenda (lo maneja el dueño en el panel)

```text
creada (activa=true) ──desactivar──▶ inactiva (invisible para clientes)
        ▲                                   │
        └────────────reactivar──────────────┘
talla: disponible=true ◀──────▶ disponible=false (talla agotada)
prenda: disponible=true ◀─────▶ disponible=false (marcada "Agotado" por el dueño, CR-001)
```

`activa` decide si la prenda se ve; `disponible` (de la prenda y de sus tallas) decide si se puede
pedir (Key Entities de la spec).

---

## 2. Datos en el navegador

### Línea del carrito (`localStorage`, clave `moda-local:carrito:v1`)

| Campo | Tipo | Reglas |
|-------|------|--------|
| `prendaId` | `string` (uuid) | Identifica la prenda. |
| `codigo` | `string` | Para el enlace al detalle. |
| `talla` | `string` | Talla elegida. `(prendaId, talla)` es único en el carrito (FR-010). |
| `cantidad` | `integer` | 1 a 10 (FR-011). Al volver a agregar se suma con tope 10 → MSJ-MAX-CANTIDAD. |
| `precioAlAgregarCentavos` | `integer` | Precio en centavos al momento de agregar; solo para avisar "El precio cambió" (FR-014). |

Reglas del carrito: máximo 20 líneas (MSJ-CARRITO-LLENO). Precio vigente, nombre, foto y
disponibilidad (incluido el estado "Agotado" de la prenda, FR-055) se toman del catálogo al mostrar.
El formato guardado no cambia con CR-001. Subtotal = precio vigente × cantidad; total = suma
de subtotales de líneas disponibles, en centavos (FR-012, FR-014, D-11). El carrito no cambia al
iniciar o cerrar sesión (FR-013).

### Pedido pendiente (`localStorage`, clave `moda-local:pedido-pendiente:v1`)

| Campo | Tipo | Reglas |
|-------|------|--------|
| `abiertoEn` | `string` (ISO 8601) | Momento en que se abrió WhatsApp con el pedido. |

Transiciones (FR-028):

```text
sin pendiente ──"Enviar pedido por WhatsApp" y comprobación OK──▶ pendiente
sin pendiente ──comprobación con prendas "Agotado" o sin conexión──▶ sin pendiente (FR-057)
pendiente ──"Sí, ya lo envié"──▶ sin pendiente + carrito vacío + datos de entrega borrados
pendiente ──"No, volver a intentar"──▶ sin pendiente (carrito y datos se conservan)
pendiente ──cerrar y reabrir la tienda──▶ pendiente (la pregunta reaparece)
```

### Datos de entrega (`sessionStorage`, clave `moda-local:entrega:v1`)

| Campo | Tipo | Reglas (FR-024) |
|-------|------|-----------------|
| `nombreCompleto` | `string` | Obligatorio, sin contar espacios de los extremos. |
| `telefono` | `string` | Obligatorio; solo dígitos, espacios, guiones y `+` inicial; 7 a 15 dígitos. |
| `direccion` | `string` | Obligatorio; texto libre, sin restricción de zona. |
| `referencias` | `string` | Opcional; admite saltos de línea. |

Se borran al responder "Sí, ya lo envié" o al cerrar sesión, y no sobreviven al cierre del navegador
(FR-021, FR-050).

### Sesión del cliente

La guarda la librería de Supabase en el navegador y se renueva sola (FR-048). La tienda solo usa
`session.user.email` para el encabezado (FR-046) y la existencia de la sesión para la ruta protegida
(FR-017, FR-018).
