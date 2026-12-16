# Implementation Plan: Tienda Moda Local v2

**Branch**: `001-tienda-react-supabase` | **Date**: 2026-12-14 (actualizado 2026-12-15 por CR-001) | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-tienda-react-supabase/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Reconstruir la tienda Moda Local como una aplicación de una sola página en React + Vite con Tailwind
CSS y React Router, que lee el catálogo (categorías, prendas y tallas) de Supabase con la librería
oficial `@supabase/supabase-js`, sin backend propio. Los clientes navegan, buscan, filtran y arman
un carrito guardado en `localStorage` sin iniciar sesión; para finalizar compra deben iniciar sesión
o crear una cuenta mínima (correo y contraseña, sin confirmación de correo). El pedido se envía como
mensaje ya escrito por un enlace `wa.me`, con pago solo en efectivo contra entrega y envío
coordinado aparte. La seguridad descansa en RLS: los clientes solo leen lo activo y nadie escribe
desde la tienda. Esquema, políticas y datos iniciales quedan en archivos SQL del repositorio.
Decisiones y justificaciones en [research.md](./research.md).

## Technical Context

**Language/Version**: JavaScript (ES2022) con JSX; Node.js 20+ para desarrollo y construcción (D-01).

**Primary Dependencies**: React 19, Vite (última estable), React Router 7 (modo declarativo),
Tailwind CSS 4 con `@tailwindcss/vite`, `@supabase/supabase-js` 2.x (D-01 a D-04).

**Storage**: Supabase PostgreSQL (tablas `categorias`, `prendas`, `tallas_prenda` con RLS) y Supabase
Storage (bucket público `prendas` para fotos). En el navegador: `localStorage` (carrito, pedido
pendiente) y `sessionStorage` (datos de entrega) (D-05 a D-07, D-10, D-14).

**Testing**: verificación manual en el navegador según [quickstart.md](./quickstart.md) (celular
360 px y escritorio) + Vitest para la lógica pura de `src/utils/` (D-16).

**Target Platform**: navegadores actuales de celular y escritorio (últimas dos versiones de Chrome,
Safari, Firefox y Edge); publicación como sitio estático.

**Project Type**: aplicación web de frontend (SPA) sobre un servicio gestionado; sin backend propio.

**Performance Goals**: primeras prendas visibles en < 3 s en red "4G" (SC-003); búsqueda y filtros
instantáneos al escribir (D-12).

**Constraints**: celular primero desde 360 px; sin servidor ni API propia; solo la llave pública en
el frontend; textos en español y precios `$1,250.00`; contraste WCAG AA y áreas táctiles de 44 px.

**Scale/Scope**: hasta ~200 prendas en 5 categorías, sin paginación; 7 pantallas (catálogo,
detalle, carrito, iniciar sesión, crear cuenta, finalizar compra, no encontrada) más dos diálogos
("¿Enviaste tu pedido?" y la advertencia de consulta de una prenda agotada, CR-001).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitución v1.1.0. Resultado previo al diseño: **PASA** (sin violaciones). Revisión posterior al
diseño (Fase 1): **PASA**, ver la última columna.

| Principio | Cómo lo cumple el plan | Post-diseño |
|-----------|------------------------|-------------|
| I. Primero el Celular | Clases de Tailwind sin prefijo = celular; `sm:`/`md:`/`lg:` (min-width) para pantallas mayores (D-02). Controles ≥ 44 px (D-17). Validación en 360 px en cada bloque de [quickstart.md](./quickstart.md). | ✅ |
| II. Framework moderno y componentes pequeños | React + Tailwind (R-001). Componentes de una sola responsabilidad agrupados por dominio; acceso a datos solo en `services/` y `hooks/`; un único sistema de estilos (D-02, D-04). | ✅ |
| III. Sin backend propio | Supabase con `@supabase/supabase-js`; sitio estático; reglas de acceso expresadas en RLS (D-04, D-05). Ningún servidor, función ni API intermedia. | ✅ |
| IV. Seguridad por defecto (NO NEGOCIABLE) | RLS en las 3 tablas, solo `SELECT` de lo activo, escritura sin política y privilegios revocados; bucket sin escritura ([contracts/base-de-datos.md](./contracts/base-de-datos.md)). Solo llave pública; `.env` en `.gitignore`; `.env.example` sin valores reales (D-15). | ✅ |
| V. Interfaz en español | Textos fijos de la spec centralizados en `src/utils/textosFijos.js`; errores del servicio traducidos en `services/` (D-08); una sola función `formatearPrecio` (D-11). | ✅ |
| VI. Código entendible | Nombres en español descriptivos; estructura de carpetas documentada abajo; comentarios solo donde la intención no es obvia. | ✅ |
| VII. Verificable en el navegador | Cada bloque de validación remite a escenarios de la spec y se ejecuta en celular y escritorio ([quickstart.md](./quickstart.md)). | ✅ |
| VIII. Trazabilidad por commits | Un commit por artefacto (`plan: ...`) y uno por tarea (`T001: ...`), según la constitución v1.1.0. | ✅ |
| IX. Diseño moderno y elegante | Tokens en `@theme` (colores, tipografía, espaciado, radios) definidos una vez; estados de carga con siluetas y de vacío/error con `EstadoMensaje`; contraste AA (D-02, D-17). | ✅ |
| Restricciones técnicas | Stack documentado y justificado en [research.md](./research.md); USD; español; sin servidores propios. | ✅ |

## Project Structure

### Documentation (this feature)

```text
specs/001-tienda-react-supabase/
├── spec.md
├── plan.md                         # Este archivo
├── research.md                     # Fase 0: decisiones D-01 a D-18
├── data-model.md                   # Fase 1: tablas, datos del navegador, estados
├── quickstart.md                   # Fase 1: puesta en marcha y validación
├── contracts/
│   ├── base-de-datos.md            # Permisos RLS, políticas y consultas
│   ├── rutas.md                    # Rutas, acceso y redirecciones
│   ├── whatsapp.md                 # Enlace wa.me y plantillas de mensaje
│   └── almacenamiento-local.md     # Claves de localStorage / sessionStorage
├── checklists/
│   ├── requirements.md
│   ├── calidad-spec.md
│   └── cr-001-disponibilidad.md    # Revisión de requisitos de CR-001
└── tasks.md                        # Fase 2 (/speckit-tasks, no lo crea este comando)
```

### Source Code (repository root)

```text
.env.example                       # Variables VITE_* sin valores reales (D-15)
.gitignore                         # Incluye .env y .env.*.local
index.html
package.json
vite.config.js                     # Plugins de React y Tailwind; configuración de Vitest
supabase/
├── migrations/
│   ├── 20261214000100_esquema_catalogo.sql   # Tablas, restricciones, índices (data-model.md)
│   ├── 20261214000200_politicas_rls.sql      # RLS, políticas, revocaciones, bucket (contracts/base-de-datos.md)
│   └── 20261215000100_disponibilidad_prendas.sql  # CR-001: columna prendas.disponible (D-19)
└── seed.sql                                  # Categorías y prendas de la versión 1 (FR-045)
public/
└── imagenes/prenda-sin-foto.svg   # Imagen de reemplazo (Edge Cases)
src/
├── main.jsx                       # Punto de entrada: proveedores + router
├── App.jsx                        # Declaración de rutas (contracts/rutas.md)
├── index.css                      # Tailwind + tokens de diseño en @theme (Principio IX)
├── components/                    # Piezas visuales reutilizables; reciben datos por props
│   ├── layout/                    # Estructura común
│   │   ├── Encabezado.jsx         #   logo, IndicadorCarrito, acceso de sesión (FR-016, FR-046)
│   │   ├── AccesoSesion.jsx       #   "Iniciar sesión" o correo + "Cerrar sesión" (FR-046, T058)
│   │   ├── IndicadorCarrito.jsx
│   │   └── DisenoPrincipal.jsx    #   encabezado + contenido + diálogo de pedido pendiente
│   ├── ui/                        # Componentes genéricos sin conocimiento del negocio
│   │   ├── Boton.jsx
│   │   ├── CampoTexto.jsx
│   │   ├── CampoContrasena.jsx    #   mostrar/ocultar contraseña (FR-047)
│   │   ├── EstadoMensaje.jsx      #   título + texto + acción para vacío/error (FR-038)
│   │   ├── Aviso.jsx              #   cajas de AVISO-PAGO / AVISO-ENVÍO / alertas
│   │   └── Dialogo.jsx            #   <dialog> accesible
│   ├── catalogo/
│   │   ├── GrillaPrendas.jsx
│   │   ├── TarjetaPrenda.jsx
│   │   ├── TarjetaPrendaEsqueleto.jsx   # silueta de carga (FR-038)
│   │   ├── FiltroCategorias.jsx
│   │   └── Buscador.jsx
│   ├── prenda/
│   │   ├── ImagenPrenda.jsx       #   alt = nombre; reemplazo si falta o falla (FR-044)
│   │   ├── SelectorTalla.jsx
│   │   ├── SelectorCantidad.jsx   #   1 a 10
│   │   ├── BotonConsultaWhatsApp.jsx
│   │   ├── EtiquetaDisponibilidad.jsx   # "Disponible" / "Agotado" (CR-001, FR-052, FR-053, T091)
│   │   └── DialogoConsultaAgotado.jsx   # advertencia antes de consultar (CR-001, FR-058, T096)
│   ├── carrito/
│   │   ├── LineaCarrito.jsx       #   incluye "No disponible" y "El precio cambió"
│   │   └── ResumenPedido.jsx      #   subtotales, total, avisos de pago y envío
│   ├── checkout/
│   │   ├── FormularioEntrega.jsx  #   validaciones de FR-024
│   │   ├── FormaDePago.jsx        #   "Efectivo contra entrega" + AVISO-PAGO-TOTAL (FR-034, T068)
│   │   └── DialogoPedidoPendiente.jsx   # "¿Enviaste tu pedido?" (FR-028)
│   └── auth/
│       └── RutaProtegida.jsx      #   redirige a /iniciar-sesion?volver=... (FR-018)
├── pages/                         # Una por ruta; componen componentes y hooks, sin acceso directo a datos
│   ├── CatalogoPage.jsx
│   ├── DetallePrendaPage.jsx
│   ├── CarritoPage.jsx
│   ├── IniciarSesionPage.jsx
│   ├── CrearCuentaPage.jsx
│   ├── FinalizarCompraPage.jsx
│   └── NoEncontradaPage.jsx
├── services/                      # Único punto de contacto con el exterior
│   ├── configuracion.js           #   lee y valida las variables VITE_* (D-15)
│   ├── supabaseCliente.js         #   cliente único de Supabase (D-04)
│   ├── catalogoService.js         #   consultas de contracts/base-de-datos.md
│   ├── authService.js             #   iniciar sesión, crear cuenta, cerrar sesión, errores en español (D-08)
│   ├── whatsappService.js         #   abre el enlace wa.me (D-13)
│   └── almacenamientoLocal.js     #   claves de contracts/almacenamiento-local.md
├── hooks/                         # Estado y efectos reutilizables; proveedores de contexto
│   ├── useCatalogo.js             #   carga, filtro y búsqueda (D-12)
│   ├── usePrenda.js               #   detalle por código
│   ├── useSesion.jsx              #   SesionProvider + useSesion (onAuthStateChange)
│   ├── useCarrito.jsx             #   CarritoProvider + useCarrito (persistencia en localStorage)
│   ├── usePedidoPendiente.js      #   marca pendiente + visibilitychange (D-14)
│   ├── useDatosEntrega.js         #   sessionStorage de los datos de entrega
│   └── useTituloPagina.js         #   document.title "{título} — Moda Local" de cada página
└── utils/                         # Funciones puras, sin React ni red: se prueban con Vitest
    ├── textosFijos.js             #   textos de la sección "Textos fijos" de la spec
    ├── formatoPrecio.js           #   aCentavos(), formatearPrecio() (D-11)
    ├── normalizarTexto.js         #   minúsculas sin acentos (D-12)
    ├── carrito.js                 #   agregar, cambiar, quitar, totales, topes 10/20
    ├── disponibilidad.js          #   regla combinada "Agotado" (CR-001, FR-051, D-21)
    ├── mensajesWhatsapp.js        #   construirMensajePedido / Consulta, construirEnlace (contracts/whatsapp.md)
    ├── validaciones.js            #   correo, contraseña ≥ 8, teléfono 7–15 dígitos
    └── rutasSeguras.js            #   valida el parámetro "volver" (contracts/rutas.md)
tests/
└── unit/                          # Vitest: una prueba por módulo de src/utils/
    ├── formatoPrecio.test.js
    ├── normalizarTexto.test.js
    ├── carrito.test.js
    ├── disponibilidad.test.js     #   CR-001
    ├── mensajesWhatsapp.test.js
    ├── validaciones.test.js
    └── rutasSeguras.test.js
```

**Structure Decision**: proyecto único de frontend en la raíz del repositorio, porque no hay backend
(Principio III). Las cinco carpetas pedidas tienen una responsabilidad cada una (Principio VI):

| Carpeta | Responsabilidad | Por qué (spec / constitución) |
|---------|-----------------|-------------------------------|
| `components/` | Piezas visuales que reciben datos por props, agrupadas por dominio (`catalogo`, `carrito`…) y una carpeta `ui/` genérica | Principio II: una responsabilidad, reutilizables, sin depender de una página |
| `pages/` | Una pantalla por ruta; arma componentes con hooks | Principio II ("salvo los componentes de página"); contracts/rutas.md |
| `services/` | Todo lo que sale del navegador o lee configuración: Supabase, WhatsApp, almacenamiento | Principio II (datos fuera de lo visual), Principio III (librería oficial), Principio IV (configuración centralizada) |
| `hooks/` | Estado compartido y efectos; los proveedores de sesión y carrito viven aquí para no abrir otra carpeta | Principio II; FR-013, FR-028, FR-048 |
| `utils/` | Funciones puras: precios, mensajes, carrito, validaciones, textos fijos | Principio V (una función de precio y textos únicos); SC-004/SC-005 probados con Vitest |

Además: `supabase/` guarda el esquema, las políticas y el seed versionados (pedido explícito, D-06);
`tests/unit/` separa las pruebas del código de la aplicación.

## Complexity Tracking

No hay violaciones de la constitución que justificar.

## Riesgos y dependencias abiertas

- **Datos de la versión 1** (D-18): su código no está en este repositorio. Hace falta la lista de
  productos y fotos para completar `supabase/seed.sql`; hasta entonces el seed lleva prendas
  provisionales (al menos una por categoría) suficientes para las pruebas.
- **Configuración manual del panel**: desactivar "Confirm email", contraseña mínima 8 y límites de
  Auth no quedan en SQL; están listados en [quickstart.md](./quickstart.md) §2 y deben verificarse
  antes de cerrar la funcionalidad.
- **Correo ya registrado** (D-08): el alta revela si un correo existe, como pide US3-11; mitigado por
  los límites de intentos del servicio.
- **Hosting**: no está decidido; cualquier hosting estático con redirección a `index.html` sirve
  (D-03). La elección no afecta la spec.

## Change Request CR-001

**Fecha**: 2026-12-15 | **Spec**: [spec.md](./spec.md) §Change Request CR-001, User Story 6, FR-051 a
FR-059, R-003, SC-012, SC-013 | **Decisiones**: [research.md](./research.md) D-19 a D-24

Actualización incremental: las decisiones D-01 a D-18 y la estructura de arriba siguen vigentes. Esta
sección solo agrega lo que exige CR-001.

### Impacto técnico

| Área | Cambio | Motivo |
|------|--------|--------|
| Base de datos | Columna `prendas.disponible boolean not null default true` en una migración **nueva** | FR-051, R-003; D-19 |
| Seguridad (RLS) | Sin políticas nuevas; la de lectura de prendas activas cubre la columna; revocación repetida | FR-041, FR-052, Principio IV; D-20 |
| Datos iniciales | `seed.sql` incluye la columna y marca `CHA-001` como agotada por el dueño | FR-045, US6; D-24 |
| Lógica de dominio | Regla combinada "Agotado" en una función pura nueva, usada por catálogo, detalle, carrito y envío | FR-051, FR-055; D-21 |
| Interfaz | Etiqueta "Disponible"/"Agotado", detalle deshabilitado accesible, aviso en finalizar compra, advertencia de consulta | FR-052 a FR-054, FR-057 a FR-059; D-23 |
| Envío por WhatsApp | Comprobación de disponibilidad al pulsar, con pestaña preparada en el mismo toque | FR-057; D-22 |
| Rutas y almacenamiento | Sin rutas ni claves nuevas; la marca de pedido pendiente se guarda solo si la comprobación pasa | FR-028, FR-057 |
| Rendimiento | Una consulta pequeña extra al enviar (solo las prendas del carrito); el catálogo no cambia de tamaño | SC-003 |

### Migración nueva (sin tocar las existentes)

```text
supabase/migrations/
├── 20261214000100_esquema_catalogo.sql      # sin cambios (ya ejecutada en Supabase)
├── 20261214000200_politicas_rls.sql         # sin cambios (ya ejecutada en Supabase)
└── 20261215000100_disponibilidad_prendas.sql  # NUEVA (CR-001)
```

Contenido esperado de la migración nueva (detalle en [data-model.md](./data-model.md) y
[contracts/base-de-datos.md](./contracts/base-de-datos.md)):

1. `alter table public.prendas add column if not exists disponible boolean not null default true;`
   todas las filas existentes quedan "Disponible" (FR-051).
2. `comment on column public.prendas.disponible` explicando la regla combinada y que la cambia el
   dueño desde el panel (R-003); `comment on table public.tallas_prenda` actualizado a "Agotado".
3. `revoke insert, update, delete, truncate on public.prendas from anon, authenticated;`
   (idempotente, defensa en profundidad).

Las migraciones de 2026-12-14 no se editan: ya se ejecutaron en Supabase y editarlas dejaría el
repositorio distinto de la base real (D-06, Principio VIII). La nueva se ejecuta una sola vez en la
base existente y, en una base nueva, después de las otras dos y antes del seed
([quickstart.md](./quickstart.md) §2).

### Ajuste de los datos iniciales

`supabase/seed.sql` (D-24):

- agrega `disponible` a la lista de columnas de `insert into public.prendas` (por lo tanto el seed
  requiere la migración nueva);
- `CHA-001` con `disponible = false`: prenda agotada por el dueño con todas sus tallas disponibles
  (US6-4, US6-7);
- `ZAP-002` sigue sin tallas disponibles (US6-10, "Agotado" por tallas) y `CAM-002` sigue con una
  talla agotada en una prenda "Disponible" (US6-10);
- el encabezado de casos de prueba cambia "Agotada" por "Agotado" y documenta `CHA-001`;
- sigue con `on conflict do nothing`: en una base ya cargada no cambia filas, por eso `CHA-001` se
  marca a mano en el panel (quickstart §2.1). La tarea pendiente T079 (catálogo real) hereda la
  columna.

### Archivos que cambian

| Archivo | Tipo | Cambio | Requisitos |
|---------|------|--------|------------|
| `src/utils/disponibilidad.js` | **nuevo** | `estaAgotada`, `tallasElegibles`, `lineaDisponible` (D-21) | FR-051, FR-055 |
| `tests/unit/disponibilidad.test.js` | **nuevo** | Las cuatro combinaciones de FR-051, prenda inexistente, talla no disponible | FR-051, CHK010 |
| `src/utils/textosFijos.js` | cambia | ETIQUETA-DISPONIBLE, ETIQUETA-AGOTADO, MSJ-SIN-EXISTENCIAS, MSJ-PEDIDO-CON-AGOTADOS, ADVERTENCIA-CONSULTA-AGOTADO | Textos fijos, Principio V |
| `src/utils/carrito.js` | cambia | `calcularResumen` usa `lineaDisponible`; el aviso de precio ya existente cubre la línea que vuelve a estar disponible | FR-055, US6-5, US6-8 |
| `tests/unit/carrito.test.js` | cambia | Línea de prenda agotada fuera del total; vuelve a contar al quedar disponible, con aviso de precio | FR-055 |
| `src/services/catalogoService.js` | cambia | Lee `disponible`; `aPrenda` usa `estaAgotada`; nueva `verificarDisponibilidad(prendaIds)` | FR-051, FR-056, FR-057 |
| `src/services/whatsappService.js` | cambia | Nueva `prepararVentana()` → `{ abrir(mensaje), cancelar() }`; `abrirWhatsApp` sigue para la consulta | FR-057; D-22, D-13 |
| `src/components/prenda/EtiquetaDisponibilidad.jsx` | **nuevo** | Etiqueta de texto con contraste AA | FR-052, FR-053, FR-059 |
| `src/components/catalogo/TarjetaPrenda.jsx` | cambia | Usa la etiqueta (siempre, también "Disponible") en lugar de la píldora "Agotada" | FR-052, FR-059 |
| `src/components/prenda/SelectorTalla.jsx` | cambia | Prenda agotada: tallas visibles y deshabilitadas | FR-054 |
| `src/components/prenda/SelectorCantidad.jsx` | cambia | Propiedad `deshabilitado` | FR-054 |
| `src/pages/DetallePrendaPage.jsx` | cambia | Etiqueta junto al precio; botón `aria-disabled` + MSJ-SIN-EXISTENCIAS asociado; el manejador rechaza agregar | FR-053, FR-054, FR-059 |
| `src/pages/FinalizarCompraPage.jsx` | cambia | Flujo de D-22; aviso de error MSJ-PEDIDO-CON-AGOTADOS con "Ir al carrito"; MSJ-SIN-CONEXIÓN si falla la comprobación | FR-057, US6-6 |
| `src/hooks/useCatalogo.js` | cambia | Permite reemplazar en memoria las prendas devueltas por la comprobación, para que el carrito las marque | FR-056, FR-057 |
| `src/components/prenda/DialogoConsultaAgotado.jsx` | **nuevo** (Fase 7) | Advertencia con "Consultar de todos modos" / "Cancelar" | FR-058 |
| `src/components/prenda/BotonConsultaWhatsApp.jsx` | ya planeado (T072) | Si la prenda está agotada, abre el diálogo antes de WhatsApp | FR-058 |
| `supabase/migrations/20261215000100_disponibilidad_prendas.sql` | **nuevo** | Columna, comentarios, revocación | FR-051, Principio IV |
| `supabase/seed.sql` | cambia | Columna y caso `CHA-001` | FR-045 |

Sin cambios: `App.jsx` y rutas, `almacenamientoLocal.js`, `mensajesWhatsapp.js` (las plantillas no
cambian, FR-058), `authService.js`, `useSesion.jsx`, `RutaProtegida.jsx`.

### Cómo se mantiene la seguridad RLS (Principio IV, NO NEGOCIABLE)

- La tabla `prendas` conserva RLS activado y su única política, `SELECT ... using (activa = true)`.
  Una política de PostgreSQL se aplica a filas, no a columnas: la columna nueva queda legible solo
  en las filas activas y no hace falta otra política.
- La política **no** filtra por `disponible`: una prenda "Agotado" debe verse (FR-052); "activa"
  sigue decidiendo si se ve y "disponible" si se puede pedir (Key Entities).
- Escritura: no hay políticas de `INSERT`/`UPDATE`/`DELETE` y los privilegios están revocados por
  tabla, lo que incluye la columna nueva; la migración repite la revocación. Solo el dueño la cambia
  desde el panel (R-003, FR-041).
- Nueva prueba de contrato 5: `update prendas set disponible = false` con la llave pública, con y
  sin sesión, no afecta filas ([contracts/base-de-datos.md](./contracts/base-de-datos.md) §4).
- La comprobación de FR-057 usa la misma llave pública y la misma política: no hay funciones del
  servidor ni llaves secretas (Principio III, D-15).

### Constitution Check (CR-001)

Revisión previa y posterior al diseño de CR-001: **PASA**, sin violaciones.

| Principio | Cómo lo cumple CR-001 |
|-----------|----------------------|
| I. Primero el Celular | Etiqueta y mensajes diseñados desde 360 px (FR-037); se validan en V8 en celular y escritorio |
| II. Componentes pequeños | Dos componentes nuevos de una responsabilidad; datos solo en `services/` y `hooks/` |
| III. Sin backend propio | Una columna y una consulta con la librería oficial; sin funciones ni servidor (R-003) |
| IV. Seguridad por defecto | RLS sin cambios que la debiliten, revocación repetida, prueba de contrato 5; solo llave pública |
| V. Interfaz en español | Cinco textos fijos nuevos centralizados; "Agotado" único en toda la tienda |
| VI. Código entendible | Columna con el mismo nombre que la de tallas; regla en una sola función |
| VII. Verificable en el navegador | Bloque V8 de quickstart con US6-1 a US6-10, SC-012 y SC-013; pruebas unitarias de la regla |
| VIII. Trazabilidad | Migración nueva en lugar de editar las ejecutadas; commits `plan:` y `T0NN:` |
| IX. Diseño | Tokens existentes de `@theme`; contraste AA en la etiqueta y estados deshabilitados claros |

### Riesgos de CR-001

- **Pestaña en blanco** (D-22): cuando la comprobación bloquea el envío, se ve abrirse y cerrarse una
  pestaña por un instante. Aceptado; se verifica en V8 que se cierra y que el aviso aparece.
- **Orden de ejecución**: el seed nuevo falla si se ejecuta antes de la migración nueva; está
  señalado en quickstart §2.
- **Precio durante la comprobación**: la comprobación solo evalúa disponibilidad (FR-057); los
  precios siguen la regla de FR-014 con el catálogo cargado en la pantalla.
- **Tareas**: las tareas de CR-001 (User Story 6) están en la Fase 9 de `tasks.md` (T081 a T100),
  todas completadas. FR-058 se implementó en T096 y T097, sin modificar T072 ni T073. La Fase 8
  (T075 a T080) sigue pendiente, y T078 remite a T099 para las 5 pruebas de seguridad.
