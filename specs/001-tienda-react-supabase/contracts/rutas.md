# Contrato: Rutas y pantallas

**Feature**: [spec.md](../spec.md) | **Plan**: [plan.md](../plan.md)

Direcciones públicas de la tienda. Los enlaces de WhatsApp (PLANTILLA-CONSULTA) dependen de
`/prenda/:codigo`, por lo que esa ruta MUST NOT cambiar sin actualizar la spec.

| Ruta | Página (`src/pages/`) | Acceso | Requisitos |
|------|------------------------|--------|------------|
| `/` | `CatalogoPage` | Público | FR-001 a FR-005, FR-038; US1 |
| `/?categoria=:slug&q=:texto` | `CatalogoPage` | Público | Filtro y búsqueda reflejados en la URL para poder compartir y volver atrás (FR-003, FR-004) |
| `/prenda/:codigo` | `DetallePrendaPage` | Público | FR-006, FR-009, FR-030; US1-5, US1-9, US5 |
| `/carrito` | `CarritoPage` | Público | FR-010 a FR-016, FR-033, FR-040; US2 |
| `/iniciar-sesion?volver=:ruta` | `IniciarSesionPage` | Público | FR-017, FR-019, FR-020, FR-042, FR-047, FR-049 |
| `/crear-cuenta?volver=:ruta` | `CrearCuentaPage` | Público | FR-022, FR-047 |
| `/finalizar-compra` | `FinalizarCompraPage` | **Requiere sesión** | FR-017, FR-018, FR-024 a FR-029, FR-034, FR-050 |
| `*` | `NoEncontradaPage` | Público | Estado de error con "Volver al catálogo" |

## Reglas

- **Ruta protegida**: `/finalizar-compra` está envuelta en `RutaProtegida`. Sin sesión redirige a
  `/iniciar-sesion?volver=/finalizar-compra` (US3-1, US3-2). Mientras se lee la sesión se muestra
  un estado de carga, nunca el contenido.
- **Entrar a finalizar compra** con el carrito vacío o con líneas "No disponible" redirige a
  `/carrito` con el aviso correspondiente (FR-029, US3-23).
- **`volver`** solo acepta rutas internas que empiecen con `/` y no con `//`; cualquier otro valor
  se reemplaza por `/` (evita redirecciones a sitios externos). Si no viene, se vuelve a `/`
  (FR-019, US3-13).
- **Diálogo "¿Enviaste tu pedido?"**: no es una ruta; se muestra sobre cualquier página mientras
  exista la marca de pedido pendiente (FR-028).
- **Confirmación de pedido enviado**: se muestra en `/carrito`, ya vacío, como mensaje de éxito tras
  "Sí, ya lo envié".
- **Encabezado** (todas las rutas): logo/enlace a `/`, indicador del carrito con cantidad de prendas
  (FR-016) y "Iniciar sesión" o correo + "Cerrar sesión" (FR-046).
- **Títulos de página** (`document.title`) en español: "Catálogo — Moda Local", "{Nombre de la
  prenda} — Moda Local", "Carrito — Moda Local", etc. (FR-036).
