# Implementation Plan: Tienda Moda Local v2

**Branch**: `001-tienda-react-supabase` | **Date**: 2026-12-14 | **Spec**: [spec.md](./spec.md)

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
detalle, carrito, iniciar sesión, crear cuenta, finalizar compra, no encontrada) más un diálogo.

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
│   └── calidad-spec.md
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
│   └── 20261214000200_politicas_rls.sql      # RLS, políticas, revocaciones, bucket (contracts/base-de-datos.md)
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
│   │   └── BotonConsultaWhatsApp.jsx
│   ├── carrito/
│   │   ├── LineaCarrito.jsx       #   incluye "No disponible" y "El precio cambió"
│   │   └── ResumenPedido.jsx      #   subtotales, total, avisos de pago y envío
│   ├── checkout/
│   │   ├── FormularioEntrega.jsx  #   validaciones de FR-024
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
│   └── useDatosEntrega.js         #   sessionStorage de los datos de entrega
└── utils/                         # Funciones puras, sin React ni red: se prueban con Vitest
    ├── textosFijos.js             #   textos de la sección "Textos fijos" de la spec
    ├── formatoPrecio.js           #   aCentavos(), formatearPrecio() (D-11)
    ├── normalizarTexto.js         #   minúsculas sin acentos (D-12)
    ├── carrito.js                 #   agregar, cambiar, quitar, totales, topes 10/20
    ├── mensajesWhatsapp.js        #   construirMensajePedido / Consulta, construirEnlace (contracts/whatsapp.md)
    ├── validaciones.js            #   correo, contraseña ≥ 8, teléfono 7–15 dígitos
    └── rutasSeguras.js            #   valida el parámetro "volver" (contracts/rutas.md)
tests/
└── unit/                          # Vitest: una prueba por módulo de src/utils/
    ├── formatoPrecio.test.js
    ├── normalizarTexto.test.js
    ├── carrito.test.js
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
