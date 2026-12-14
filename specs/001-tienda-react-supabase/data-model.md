# Data Model: Tienda Moda Local v2

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-14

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

- **Prenda "Agotada"**: prenda activa sin ninguna fila de `tallas_prenda` con `disponible = true`.
  No se puede agregar al carrito (Edge Cases, FR-009).
- **Línea "No disponible"**: línea del carrito cuya prenda ya no se puede leer (inactiva o borrada)
  o cuya talla no existe o tiene `disponible = false` (FR-014, FR-029).

### Acceso (RLS)

Resumen; detalle y SQL esperado en [contracts/base-de-datos.md](./contracts/base-de-datos.md).

| Tabla | `SELECT` (anon y authenticated) | `INSERT` / `UPDATE` / `DELETE` |
|-------|----------------------------------|--------------------------------|
| `categorias` | Todas las filas | Denegado (sin política, privilegios revocados) |
| `prendas` | Solo `activa = true` | Denegado |
| `tallas_prenda` | Solo si su prenda está activa | Denegado |

### Ciclo de vida de una prenda (lo maneja el dueño en el panel)

```text
creada (activa=true) ──desactivar──▶ inactiva (invisible para clientes)
        ▲                                   │
        └────────────reactivar──────────────┘
talla: disponible=true ◀──────▶ disponible=false (agotada)
```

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
disponibilidad se toman del catálogo al mostrar. Subtotal = precio vigente × cantidad; total = suma
de subtotales de líneas disponibles, en centavos (FR-012, FR-014, D-11). El carrito no cambia al
iniciar o cerrar sesión (FR-013).

### Pedido pendiente (`localStorage`, clave `moda-local:pedido-pendiente:v1`)

| Campo | Tipo | Reglas |
|-------|------|--------|
| `abiertoEn` | `string` (ISO 8601) | Momento en que se abrió WhatsApp con el pedido. |

Transiciones (FR-028):

```text
sin pendiente ──"Enviar pedido por WhatsApp"──▶ pendiente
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
