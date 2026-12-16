---

description: "Lista de tareas para implementar la Tienda Moda Local v2"
---

# Tasks: Tienda Moda Local v2

**Input**: Design documents from `/specs/001-tienda-react-supabase/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: el plan (D-16) define pruebas unitarias con Vitest solo para las funciones puras de
`src/utils/`; se incluyen junto a cada módulo. El resto se valida a mano en el navegador con
[quickstart.md](./quickstart.md), en vista de celular (360 px) y de escritorio (Principio VII).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

Proyecto único de frontend en la raíz del repositorio: `src/`, `tests/unit/`, `supabase/`, `public/`
(ver "Project Structure" en [plan.md](./plan.md)). Textos visibles siempre desde
`src/utils/textosFijos.js` o en español dentro del componente; precios siempre con
`formatearPrecio`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Proyecto React + Vite + Tailwind listo para arrancar

- [X] T001 Crear el proyecto Vite con React en la raíz: `package.json` (scripts `dev`, `build`, `preview`, `test`; dependencias `react`, `react-dom`, `react-router`, `@supabase/supabase-js`; desarrollo `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `vitest`), `index.html` con `lang="es"` y título "Moda Local", y `src/main.jsx` mínimo (research.md D-01)
- [X] T002 Configurar `vite.config.js` con los plugins de React y Tailwind y la sección `test` de Vitest apuntando a `tests/unit/**/*.test.js` (research.md D-02, D-16)
- [X] T003 [P] Crear `.gitignore` (node_modules, dist, `.env`, `.env.*.local`) y `.env.example` con `VITE_SUPABASE_URL`, `VITE_SUPABASE_LLAVE_PUBLICA` y `VITE_WHATSAPP_TIENDA` con valores de ejemplo no reales (research.md D-15, Principio IV)
- [X] T004 [P] Crear `src/index.css` con `@import "tailwindcss"` y los tokens de diseño en `@theme`: paleta sobria con contraste WCAG AA, tipografías, espaciados y radios definidos una sola vez (research.md D-02, D-17; Principio IX)
- [X] T005 [P] Crear la imagen de reemplazo neutra `public/imagenes/prenda-sin-foto.svg` (Edge Cases de la spec)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Base de datos segura, configuración, cliente de Supabase, utilidades comunes y esqueleto de rutas

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T006 Escribir `supabase/migrations/20261214000100_esquema_catalogo.sql` con las tablas, claves, restricciones e índices de data-model.md §1: `categorias.id`, `categorias.nombre`, `categorias.slug`, `categorias.orden`; `prendas.id`, `prendas.codigo`, `prendas.nombre`, `prendas.descripcion`, `prendas.precio`, `prendas.foto_url`, `prendas.categoria_id`, `prendas.activa`, `prendas.creada_en`; `tallas_prenda.id`, `tallas_prenda.prenda_id`, `tallas_prenda.talla`, `tallas_prenda.disponible`, `tallas_prenda.orden` y la restricción única `(prenda_id, talla)`
- [X] T007 Escribir `supabase/migrations/20261214000200_politicas_rls.sql` exactamente según contracts/base-de-datos.md §1 y §2: RLS activado en las tres tablas, revocación de INSERT/UPDATE/DELETE/TRUNCATE a `anon` y `authenticated`, las tres políticas SELECT y el bucket público `prendas` sin políticas de escritura (depende de T006)
- [X] T008 Escribir `supabase/seed.sql` con las cinco categorías (data-model.md `categorias.nombre`, `categorias.slug`, `categorias.orden`) y prendas con códigos `CAT-NNN` (data-model.md `prendas.codigo`) y tallas (data-model.md `tallas_prenda.talla`, `tallas_prenda.disponible`). Mientras no estén los datos de la versión 1 (research.md D-18): al menos dos prendas por categoría marcadas como provisionales en su descripción, e incluir para pruebas una prenda inactiva (`prendas.activa`), una agotada (todas sus tallas con `disponible = false`), una sin foto (`prendas.foto_url` vacía) y una cuyo nombre lleve acento ("Café") (depende de T006)
- [X] T009 [P] Crear `src/services/configuracion.js` que lee `VITE_SUPABASE_URL`, `VITE_SUPABASE_LLAVE_PUBLICA` y `VITE_WHATSAPP_TIENDA`, exporta sus valores y avisa en consola (solo en desarrollo) si falta alguna (research.md D-15)
- [X] T010 Crear `src/services/supabaseCliente.js` con el único cliente `createClient(url, llavePublica)` de la librería oficial (research.md D-04; depende de T009)
- [X] T011 [P] Crear `src/utils/textosFijos.js` con todas las constantes de la sección "Textos fijos" de la spec (AVISO-PAGO, AVISO-PAGO-TOTAL como función que recibe el total formateado, AVISO-ENVÍO, LÍNEA-PAGO, MSJ-MAX-CANTIDAD, MSJ-CARRITO-LLENO, MSJ-DEMASIADOS-INTENTOS, MSJ-SIN-CONEXIÓN, MSJ-WHATSAPP-NO-DISPONIBLE)
- [X] T012 [P] Crear `src/utils/formatoPrecio.js` con `aCentavos(precio)` (redondeo `Math.round(precio * 100)`) y `formatearPrecio(centavos)` → `$1,250.00` con `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })` (data-model.md `prendas.precio`; research.md D-11)
- [X] T013 [P] Escribir `tests/unit/formatoPrecio.test.js`: `$0.00`, `$45.00`, `$1,250.00`, `$1,234,567.89` y que `aCentavos(0.1) + aCentavos(0.2) === 30`
- [X] T014 [P] Crear `src/services/almacenamientoLocal.js` con funciones leer/guardar/borrar para las tres claves de contracts/almacenamiento-local.md, lectura tolerante (JSON inválido → valor vacío) y funcionamiento en memoria si el navegador no permite guardar
- [X] T015 [P] Crear `src/components/ui/Boton.jsx` (variantes principal, secundaria y enlace; mínimo 44 × 44 px con `min-h-11 min-w-11`; foco visible con `focus-visible:`; estado desactivado) (FR-043, FR-044)
- [X] T016 [P] Crear `src/components/ui/EstadoMensaje.jsx` (título, texto explicativo y una acción opcional; variantes vacío y error) (FR-038)
- [X] T017 [P] Crear `src/components/ui/Aviso.jsx` (caja de aviso informativo, de alerta y de éxito, con `role="status"` o `role="alert"` según el caso)
- [X] T018 [P] Crear `src/components/ui/Dialogo.jsx` sobre `<dialog>` nativo: modal, foco inicial en la primera acción, cierre con Escape solo si se indica, título asociado con `aria-labelledby` (research.md D-17)
- [X] T019 Crear `src/components/layout/Encabezado.jsx` (logo con enlace a `/` y espacio reservado para carrito y sesión) y `src/components/layout/DisenoPrincipal.jsx` (encabezado + `<main>` con ancho máximo y márgenes celular primero) (depende de T015)
- [X] T020 Crear `src/pages/NoEncontradaPage.jsx` con `EstadoMensaje` y la acción "Volver al catálogo" (depende de T016)
- [X] T021 Crear `src/App.jsx` con `Routes` de React Router para todas las rutas de contracts/rutas.md (páginas aún no creadas como componentes provisionales con su título) dentro de `DisenoPrincipal`, y conectar `BrowserRouter` en `src/main.jsx` importando `src/index.css` (depende de T019, T020)

**Checkpoint**: `npm run dev` muestra el esqueleto; las migraciones y el seed se ejecutan sin errores en Supabase (quickstart.md §2)

---

## Phase 3: User Story 1 - Explorar el catálogo y ver el detalle de una prenda (Priority: P1) 🎯 MVP

**Goal**: el cliente ve el catálogo leído de Supabase, filtra por categoría, busca mientras escribe y abre el detalle de una prenda.

**Independent Test**: quickstart.md V1 (US1-1 a US1-10) en celular y escritorio, con el seed cargado.

- [X] T022 [P] [US1] Crear `src/utils/normalizarTexto.js` (`normalizarTexto(texto)`: `normalize('NFD')`, quitar marcas diacríticas, minúsculas, recortar) (research.md D-12)
- [X] T023 [P] [US1] Escribir `tests/unit/normalizarTexto.test.js`: "Café", "CAFÉ" y "cafe" producen lo mismo; "Peñalosa" → "penalosa"
- [X] T024 [US1] Crear `src/services/catalogoService.js` con `obtenerCategorias()`, `obtenerCatalogo()` y `obtenerPrendaPorCodigo(codigo)` exactamente como contracts/base-de-datos.md §3 (orden por data-model.md `prendas.creada_en` descendente y por `categorias.orden`; tallas ordenadas por `tallas_prenda.orden`; sin filtrar `activa` en la consulta), convirtiendo `prendas.precio` a centavos con `aCentavos` y lanzando errores con mensaje en español (depende de T010, T012)
- [X] T025 [US1] Crear `src/hooks/useCatalogo.js`: carga categorías y catálogo, expone estados cargando/error/listo y `reintentar()`, lee y escribe `categoria` y `q` en la URL, filtra por `categorias.slug` y busca por nombre normalizado mientras se escribe, sin mínimo de caracteres (FR-001, FR-003, FR-004; depende de T022, T024)
- [X] T026 [US1] Crear `src/hooks/usePrenda.js` (detalle por código con estados cargando/error/no encontrada; `null` del servicio → no encontrada) (depende de T024)
- [X] T027 [P] [US1] Crear `src/components/prenda/ImagenPrenda.jsx`: `alt` = nombre de la prenda, imagen de reemplazo si data-model.md `prendas.foto_url` está vacía o si la foto falla al cargar (`onError`), proporción fija para evitar saltos (FR-044, Edge Cases)
- [X] T028 [P] [US1] Crear `src/components/catalogo/TarjetaPrenda.jsx` (foto, nombre, precio con `formatearPrecio`, etiqueta "Agotada" según la regla derivada de data-model.md §1; enlace a `/prenda/:codigo`) y `src/components/catalogo/TarjetaPrendaEsqueleto.jsx` (silueta con `animate-pulse`) (FR-005, FR-038; depende de T027)
- [X] T029 [P] [US1] Crear `src/components/catalogo/FiltroCategorias.jsx` ("Todas" + categorías en orden; botones con estado activo accesible `aria-pressed`; desplazable en horizontal dentro de sí mismo en 360 px sin desbordar la página) (FR-002, FR-003, FR-037)
- [X] T030 [P] [US1] Crear `src/components/catalogo/Buscador.jsx` (campo con etiqueta visible o `aria-label` "Buscar prendas", botón para limpiar) (FR-004)
- [X] T031 [US1] Crear `src/components/catalogo/GrillaPrendas.jsx`: grilla celular primero (2 columnas en 360 px, más columnas con `md:`/`lg:`), siluetas mientras carga, `EstadoMensaje` para búsqueda sin resultados ("Limpiar búsqueda"), categoría vacía ("No hay prendas en esta categoría por ahora" + "Ver todas") y error ("Reintentar") (FR-038, Edge Cases; depende de T016, T028)
- [X] T032 [US1] Crear `src/pages/CatalogoPage.jsx` combinando `useCatalogo`, `FiltroCategorias`, `Buscador` y `GrillaPrendas`; `document.title` "Catálogo — Moda Local" (depende de T025, T029, T030, T031)
- [X] T033 [P] [US1] Crear `src/components/prenda/SelectorTalla.jsx`: solo tallas con data-model.md `tallas_prenda.disponible` verdadero, en `tallas_prenda.orden`, como grupo de opciones accesible (`role="radiogroup"`), cada opción de al menos 44 px; con cero tallas disponibles muestra "Agotada" (FR-006, Edge Cases)
- [X] T034 [US1] Crear `src/pages/DetallePrendaPage.jsx`: foto, nombre, precio, descripción, código (data-model.md `prendas.codigo`) y `SelectorTalla`; prenda inexistente o inactiva → "Esta prenda no está disponible" con enlace al catálogo; `document.title` "{nombre} — Moda Local" (FR-006, US1-5, US1-9; depende de T026, T027, T033)
- [X] T035 [US1] Reemplazar en `src/App.jsx` los componentes provisionales de `/` y `/prenda/:codigo` por `CatalogoPage` y `DetallePrendaPage` (depende de T032, T034)

**Checkpoint**: quickstart.md V1 pasa en celular y escritorio → MVP de catálogo listo

---

## Phase 4: User Story 2 - Armar el carrito (Priority: P1)

**Goal**: el cliente agrega prendas con talla y cantidad, edita el carrito y lo conserva al volver, sin sesión, viendo los avisos de pago y envío.

**Independent Test**: quickstart.md V2 (US2-1 a US2-11) sin iniciar sesión.

- [X] T036 [P] [US2] Crear `src/utils/carrito.js` con funciones puras `agregarLinea`, `cambiarCantidad`, `quitarLinea`, `vaciar` y `calcularResumen(lineas, catalogo)` según data-model.md §2 "Línea del carrito": `Línea del carrito.prendaId`, `Línea del carrito.codigo`, `Línea del carrito.talla` (único junto con `prendaId`), `Línea del carrito.cantidad` (al volver a agregar suma con tope 10 y devuelve el aviso MSJ-MAX-CANTIDAD), `Línea del carrito.precioAlAgregarCentavos`; máximo 20 líneas (MSJ-CARRITO-LLENO); el resumen marca líneas "No disponible", detecta cambio de precio y suma subtotales y total en centavos solo de líneas disponibles (FR-010 a FR-014)
- [X] T037 [P] [US2] Escribir `tests/unit/carrito.test.js`: agrupación por prenda y talla, tallas distintas en líneas separadas, 8 + 2 = 10, 8 + 3 = 10 con aviso, cantidad nunca < 1 ni > 10, línea 21 rechazada, línea "No disponible" fuera del total, cambio de precio detectado, total exacto en centavos
- [X] T038 [US2] Crear `src/hooks/useCarrito.jsx` con `CarritoProvider` y `useCarrito`: estado con las funciones de `src/utils/carrito.js`, lectura inicial y guardado en `localStorage` mediante `almacenamientoLocal.js` (clave `moda-local:carrito:v1`; descartar líneas con `Línea del carrito.cantidad` fuera de 1–10 y recortar a 20), cantidad total de prendas y último aviso; sin dependencia de la sesión (FR-013; depende de T014, T036)
- [X] T039 [US2] Envolver la aplicación con `CarritoProvider` en `src/main.jsx` (depende de T038)
- [X] T040 [P] [US2] Crear `src/components/prenda/SelectorCantidad.jsx` (botones − y + de 44 px y valor visible, límites 1 a 10, etiquetas accesibles "Disminuir cantidad" / "Aumentar cantidad") (FR-006, FR-011)
- [X] T041 [US2] Agregar a `src/pages/DetallePrendaPage.jsx` el `SelectorCantidad` y el botón "Agregar al carrito": sin talla elegida no agrega y pide "Elige una talla"; al agregar muestra confirmación o MSJ-MAX-CANTIDAD / MSJ-CARRITO-LLENO con `Aviso`; desactivado si la prenda está agotada (FR-009, US2-1 a US2-3, US2-10; depende de T034, T038, T040)
- [X] T042 [P] [US2] Crear `src/components/layout/IndicadorCarrito.jsx` (enlace a `/carrito` con ícono y cantidad total de prendas, `aria-label` "Carrito, N prendas") e integrarlo en `src/components/layout/Encabezado.jsx` (FR-016; depende de T038)
- [X] T043 [P] [US2] Crear `src/components/carrito/LineaCarrito.jsx`: foto, nombre con enlace al detalle, talla, `SelectorCantidad`, precio unitario, subtotal, botón "Quitar"; variante "No disponible" (sin subtotal, solo "Quitar") y texto "El precio cambió: antes $X, ahora $Y" cuando corresponda (FR-012, FR-014; depende de T027, T040)
- [X] T044 [P] [US2] Crear `src/components/carrito/ResumenPedido.jsx`: lista opcional de líneas en modo solo lectura (para finalizar compra), total con `formatearPrecio`, AVISO-PAGO y AVISO-ENVÍO junto al total con `Aviso`; reutilizable en carrito y finalizar compra (FR-012, FR-033, FR-040; depende de T017)
- [X] T045 [US2] Crear `src/pages/CarritoPage.jsx`: carga el catálogo con `useCatalogo` para precios y disponibilidad vigentes, lista `LineaCarrito`, muestra `ResumenPedido`; carrito vacío → `EstadoMensaje` con "Volver al catálogo" y sin botón de finalizar; botón "Finalizar compra" que lleva a `/finalizar-compra`, desactivado con explicación si hay líneas "No disponible"; espacio para el mensaje de éxito de pedido enviado (`?enviado=1`); `document.title` "Carrito — Moda Local" (US2-5 a US2-9, US2-11, FR-029; depende de T025, T038, T043, T044)
- [X] T046 [US2] Reemplazar en `src/App.jsx` el componente provisional de `/carrito` por `CarritoPage` (depende de T045)

**Checkpoint**: quickstart.md V2 pasa sin sesión; el carrito sobrevive al cierre del navegador

---

## Phase 5: User Story 3 - Finalizar la compra por WhatsApp con sesión iniciada (Priority: P2)

**Goal**: inicio de sesión y alta mínima, ruta protegida, datos de entrega y envío del pedido por WhatsApp con la pregunta "¿Enviaste tu pedido?".

**Independent Test**: quickstart.md V3 y V4 (US3-1 a US3-23).

- [X] T047 [P] [US3] Crear `src/utils/validaciones.js`: `validarCorreo`, `validarContrasena` (al menos 8 caracteres) y `validarDatosEntrega` según data-model.md §2 "Datos de entrega": `Datos de entrega.nombreCompleto`, `Datos de entrega.telefono`, `Datos de entrega.direccion` y `Datos de entrega.referencias`; devuelve mensajes en español por campo (FR-022, FR-024)
- [X] T048 [P] [US3] Escribir `tests/unit/validaciones.test.js`: teléfonos "+593 99 123 4567" y "099-123-4567" válidos, "12-34", "abc1234567" y 16 dígitos inválidos; nombre solo con espacios inválido; referencias vacías válidas; contraseña de 7 caracteres inválida
- [X] T049 [P] [US3] Crear `src/utils/rutasSeguras.js` con `rutaDeVuelta(valor)` según contracts/rutas.md ("Reglas": solo rutas que empiezan con `/` y no con `//`; si no, `/`) y escribir `tests/unit/rutasSeguras.test.js` (`/finalizar-compra` → igual; `https://otro.sitio`, `//otro.sitio` y vacío → `/`)
- [X] T050 [P] [US3] Crear en `src/utils/mensajesWhatsapp.js` las funciones `construirMensajePedido(lineas, totalCentavos, entrega)` y `construirEnlaceWhatsApp(numero, mensaje)` exactamente según contracts/whatsapp.md §1 y §2 (usar `Datos de entrega.referencias` solo si no queda vacío tras recortar; conservar saltos de línea) y `numeroWhatsAppValido(numero)` (8 a 15 dígitos tras quitar `+`, espacios y guiones)
- [X] T051 [US3] Escribir `tests/unit/mensajesWhatsapp.test.js` para el pedido: el ejemplo de contracts/whatsapp.md §2 se reproduce carácter por carácter; sin referencias se omite la línea; el total es la suma exacta de subtotales; el enlace codifica "Peñalosa #3-2", `&` y `\n` como `%0A` (SC-004, SC-005, US3-20; depende de T050)
- [X] T052 [US3] Crear `src/services/authService.js` con `iniciarSesion`, `crearCuenta` (`signUp`, espera sesión inmediata) y `cerrarSesion` de la librería oficial, traduciendo errores a español según research.md D-08: credenciales inválidas → "Correo o contraseña incorrectos"; usuario ya registrado → "Ya existe una cuenta con este correo. Inicia sesión."; límite de intentos (429 / `over_request_rate_limit`) → MSJ-DEMASIADOS-INTENTOS; error de red → MSJ-SIN-CONEXIÓN (FR-020, FR-022, FR-042, FR-049; depende de T010, T011)
- [X] T053 [US3] Crear `src/hooks/useSesion.jsx` con `SesionProvider` y `useSesion`: sesión inicial con `getSession`, suscripción a `onAuthStateChange`, expone `sesion`, `correo`, `cargando` y `cerrarSesion()`, que además borra los datos de entrega con `almacenamientoLocal.js` (FR-021, FR-048; depende de T014, T052)
- [X] T054 [US3] Envolver la aplicación con `SesionProvider` en `src/main.jsx` (depende de T053)
- [X] T055 [P] [US3] Crear `src/components/ui/CampoTexto.jsx` (etiqueta visible, mensaje de error asociado con `aria-describedby`, `aria-invalid`, variante de área de texto para varias líneas) y `src/components/ui/CampoContrasena.jsx` (un solo campo con botón "Mostrar contraseña" / "Ocultar contraseña" de 44 px) (FR-047, FR-044)
- [X] T056 [US3] Crear `src/pages/IniciarSesionPage.jsx`: formulario de correo y contraseña, mensaje de error con `Aviso`, botón desactivado mientras envía, enlace "Crear cuenta" que conserva `volver`, y al iniciar sesión navega a `rutaDeVuelta(volver)`; `document.title` "Iniciar sesión — Moda Local" (US3-3, US3-4, US3-13 a US3-16; depende de T049, T053, T055)
- [X] T057 [US3] Crear `src/pages/CrearCuentaPage.jsx`: correo y contraseña con validación de al menos 8 caracteres antes de enviar, mensaje de correo ya registrado con enlace a iniciar sesión, al crear la cuenta navega a `rutaDeVuelta(volver)`; `document.title` "Crear cuenta — Moda Local" (US3-10 a US3-12; depende de T047, T049, T053, T055)
- [X] T058 [US3] Completar `src/components/layout/Encabezado.jsx` con el acceso de sesión: sin sesión "Iniciar sesión" (con `volver` = ruta actual); con sesión el correo y "Cerrar sesión", que no toca el carrito (FR-046, FR-013, US3-9; depende de T053)
- [X] T059 [US3] Crear `src/components/auth/RutaProtegida.jsx`: mientras `cargando` muestra un estado de carga; sin sesión redirige a `/iniciar-sesion?volver=` + ruta actual; con sesión muestra el contenido (FR-017, FR-018; depende de T053)
- [X] T060 [US3] Crear `src/services/whatsappService.js` con `whatsappDisponible` (usa `numeroWhatsAppValido` sobre `VITE_WHATSAPP_TIENDA`) y `abrirWhatsApp(mensaje)` con `window.open(url, '_blank', 'noopener')` (research.md D-13; depende de T009, T050)
- [X] T061 [US3] Crear `src/hooks/useDatosEntrega.js`: estado de los datos de entrega guardado en `sessionStorage` (`moda-local:entrega:v1`) con `Datos de entrega.nombreCompleto`, `Datos de entrega.telefono`, `Datos de entrega.direccion` y `Datos de entrega.referencias` de data-model.md, y `borrar()` (FR-050; depende de T014)
- [X] T062 [US3] Crear `src/hooks/usePedidoPendiente.js`: `marcarPendiente()` guarda `Pedido pendiente.abiertoEn` de data-model.md en `localStorage` (`moda-local:pedido-pendiente:v1`); `pendiente` se recalcula al montar y en `visibilitychange`; `confirmarEnviado()` vacía el carrito, borra los datos de entrega y la marca; `reintentar()` solo borra la marca (FR-028, research.md D-14; depende de T014, T038)
- [X] T063 [P] [US3] Crear `src/components/checkout/FormularioEntrega.jsx` con `CampoTexto` para nombre completo, teléfono, dirección y referencias (área de texto), mostrando los errores de `validarDatosEntrega` al confirmar (FR-024, US3-5, US3-18; depende de T047, T055)
- [X] T064 [US3] Crear `src/components/checkout/DialogoPedidoPendiente.jsx` con `Dialogo`: título "¿Enviaste tu pedido?", botones "Sí, ya lo envié" (llama `confirmarEnviado()` y navega a `/carrito?enviado=1`) y "No, volver a intentar" (llama `reintentar()`); sin cierre con Escape; montarlo en `src/components/layout/DisenoPrincipal.jsx` para que aparezca en cualquier ruta mientras haya pendiente (US3-8, US3-19; depende de T018, T062)
- [X] T065 [US3] Mostrar en `src/pages/CarritoPage.jsx` la confirmación "Tu pedido fue enviado. Te escribiremos por WhatsApp para coordinar la entrega." con `Aviso` de éxito cuando llega `?enviado=1` (US3-8; depende de T045)
- [X] T066 [US3] Crear `src/pages/FinalizarCompraPage.jsx`: si el carrito está vacío o tiene líneas "No disponible" redirige a `/carrito`; muestra `ResumenPedido` con las líneas en solo lectura, `FormularioEntrega` y el botón "Enviar pedido por WhatsApp" que valida, arma `construirMensajePedido` con los montos de `calcularResumen`, llama `marcarPendiente()` y `abrirWhatsApp()` en el mismo clic; `document.title` "Finalizar compra — Moda Local" (FR-025 a FR-029, US3-6, US3-7, US3-21 a US3-23; depende de T044, T060, T061, T062, T063)
- [X] T067 [US3] Reemplazar en `src/App.jsx` los componentes provisionales de `/iniciar-sesion`, `/crear-cuenta` y `/finalizar-compra` por sus páginas, con `/finalizar-compra` envuelta en `RutaProtegida` (depende de T056, T057, T059, T066)

**Checkpoint**: quickstart.md V3 y V4 pasan; sin sesión nunca se llega a generar un mensaje (SC-007)

---

## Phase 6: User Story 4 - Pago en efectivo contra entrega claro en todo el flujo (Priority: P2)

**Goal**: la forma de pago única y los avisos de pago y envío son visibles y consistentes en carrito, finalizar compra y mensaje.

**Independent Test**: quickstart.md V5 (US4-1 a US4-6, SC-006).

- [X] T068 [P] [US4] Crear `src/components/checkout/FormaDePago.jsx`: sección "Forma de pago" con "Efectivo contra entrega" como única opción, mostrada seleccionada y no modificable (sin controles de tarjeta ni de pago en línea), seguida de AVISO-PAGO-TOTAL con el total formateado (FR-032, FR-034)
- [X] T069 [US4] Integrar `FormaDePago` en `src/pages/FinalizarCompraPage.jsx` junto al total, conservando AVISO-ENVÍO de `ResumenPedido` (US4-2, US4-3, US4-5, US4-6; depende de T066, T068)
- [X] T070 [US4] Ampliar `tests/unit/mensajesWhatsapp.test.js` con aserciones de que todo mensaje de pedido contiene LÍNEA-PAGO y AVISO-ENVÍO tomados de `src/utils/textosFijos.js` y que `Total` indica "(no incluye envío)" (FR-035, FR-040, US4-4; depende de T051)

**Checkpoint**: quickstart.md V5 pasa en los tres lugares (carrito, finalizar compra, mensaje)

---

## Phase 7: User Story 5 - Consultar una prenda por WhatsApp (Priority: P3)

**Goal**: consulta por WhatsApp desde el detalle de una prenda, sin sesión, y botones desactivados si no hay número configurado.

**Independent Test**: quickstart.md V6 (US5-1 a US5-4).

- [X] T071 [US5] Agregar a `src/utils/mensajesWhatsapp.js` la función `construirMensajeConsulta(prenda, talla, urlDetalle)` según contracts/whatsapp.md §3 (incluye data-model.md `prendas.codigo`; omite el tramo de talla si no hay) y sus casos en `tests/unit/mensajesWhatsapp.test.js` (con talla, sin talla, enlace `/prenda/VES-002`) (FR-030; depende de T050, T070)
- [X] T072 [P] [US5] Crear `src/components/prenda/BotonConsultaWhatsApp.jsx`: arma el mensaje con `window.location.origin + '/prenda/' + codigo`, la talla elegida si existe y abre con `abrirWhatsApp`; si `whatsappDisponible` es falso queda desactivado y muestra MSJ-WHATSAPP-NO-DISPONIBLE (FR-030, FR-031; depende de T060)
- [X] T073 [US5] Integrar `BotonConsultaWhatsApp` en `src/pages/DetallePrendaPage.jsx` pasando la talla elegida (US5-1 a US5-3; depende de T041, T071, T072)
- [X] T074 [US5] En `src/pages/FinalizarCompraPage.jsx`, si `whatsappDisponible` es falso, desactivar "Enviar pedido por WhatsApp" y mostrar MSJ-WHATSAPP-NO-DISPONIBLE (FR-031, US5-4; depende de T066, T060)

**Checkpoint**: quickstart.md V6 pasa, también con `VITE_WHATSAPP_TIENDA` vacía

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: accesibilidad, seguridad, documentación y validación final de toda la funcionalidad

- [X] T075 [P] Revisión de accesibilidad y diseño en `src/components/` y `src/pages/`: contraste AA de los tokens de `src/index.css`, áreas táctiles ≥ 44 px, foco visible, `alt` de fotos, navegación completa con teclado de catálogo → detalle → carrito → finalizar compra y diálogo (FR-043, FR-044; Principio IX)
- [ ] T076 [P] Revisión de textos en `src/`: todo texto visible en español, sin términos técnicos en errores, avisos tomados de `src/utils/textosFijos.js` y precios solo con `formatearPrecio` (FR-036, Principio V)
- [ ] T077 [P] Crear `README.md` en la raíz con descripción, requisitos, enlace a `specs/001-tienda-react-supabase/quickstart.md`, variables de entorno y estructura de carpetas resumida del plan (Principio VI)
- [ ] T078 Verificación de seguridad según quickstart.md §5: las 5 pruebas de contracts/base-de-datos.md §4 con y sin sesión ya se ejecutaron en T099 (15/15 en cada caso; ver "CR-001 · T099: seguridad" en el apartado "Resultados" de quickstart.md), así que esta tarea remite a esos resultados y completa el resto: RLS visible en el panel, ajustes manuales de Auth (quickstart.md §2: "Confirm email" desactivado, contraseña mínima 8, límites activos) y búsqueda de llaves secretas en el historial; anotar resultados en `specs/001-tienda-react-supabase/quickstart.md` como apartado "Resultados" (Principio IV, SC-011)
- [ ] T079 Reemplazar las prendas provisionales de `supabase/seed.sql` por el catálogo real de la versión 1 (data-model.md `prendas.codigo`, `prendas.nombre`, `prendas.descripcion`, `prendas.precio`, `prendas.foto_url`, `prendas.categoria_id`; `tallas_prenda.talla`) cuando estén disponibles su lista de productos y fotos (research.md D-18, FR-045)
- [ ] T080 Ejecutar `npm test` y `npm run build` sin errores y validar quickstart.md §4 completo (V1 a V7) en vista de celular (360 px) y escritorio, incluidas las mediciones SC-001, SC-002, SC-003 y SC-008; registrar resultados en el apartado "Resultados" de `specs/001-tienda-react-supabase/quickstart.md` (Principio VII)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias.
- **Foundational (Phase 2)**: depende de Setup; BLOQUEA todas las historias.
- **US1 (Phase 3)**: depende de Foundational.
- **US2 (Phase 4)**: depende de Foundational; usa `useCatalogo` (T025), `ImagenPrenda` (T027) y `DetallePrendaPage` (T034) de US1.
- **US3 (Phase 5)**: depende de Foundational; usa el carrito (T038, T044, T045) de US2.
- **US4 (Phase 6)**: depende de `FinalizarCompraPage` (T066) de US3; los avisos del carrito ya existen desde US2 (T044).
- **US5 (Phase 7)**: depende de US1 (detalle) y de `whatsappService` / `mensajesWhatsapp` (T050, T060) de US3.
- **Polish (Phase 8)**: depende de todas las historias.

### User Story Dependencies

```text
Setup → Foundational → US1 (P1) → US2 (P1) → US3 (P2) → US4 (P2)
                                              └────────→ US5 (P3)
```

US1 es entregable por sí sola. US2 se prueba sin sesión. US3 agrega la compra. US4 y US5 son
independientes entre sí una vez terminada US3.

### Within Each User Story

- `utils/` (funciones puras y sus pruebas) → `services/` → `hooks/` → `components/` → `pages/` →
  conexión en `App.jsx` / `main.jsx`.
- Cerrar cada historia con su validación de quickstart.md en celular y escritorio antes de pasar a
  la siguiente.

### Parallel Opportunities

- Setup: T003, T004, T005.
- Foundational: T009, T011, T012, T013, T014, T015, T016, T017, T018 (T006 → T007/T008 en serie).
- US1: T022 + T023, T027, T029, T030, T033 en paralelo; luego T028, T031.
- US2: T036 + T037, T040 en paralelo; luego T042, T043, T044 en paralelo.
- US3: T047, T048, T049, T050, T055 en paralelo; T063 tras T047/T055.
- US4: T068 en paralelo con T070.
- US5: T072 en paralelo con T071.
- Polish: T075, T076, T077.

---

## Parallel Example: User Story 1

```bash
# Funciones puras y componentes sin dependencias entre sí:
Task: "Crear src/utils/normalizarTexto.js"
Task: "Escribir tests/unit/normalizarTexto.test.js"
Task: "Crear src/components/prenda/ImagenPrenda.jsx"
Task: "Crear src/components/catalogo/FiltroCategorias.jsx"
Task: "Crear src/components/catalogo/Buscador.jsx"
Task: "Crear src/components/prenda/SelectorTalla.jsx"
```

## Parallel Example: User Story 3

```bash
Task: "Crear src/utils/validaciones.js"
Task: "Escribir tests/unit/validaciones.test.js"
Task: "Crear src/utils/rutasSeguras.js y tests/unit/rutasSeguras.test.js"
Task: "Crear construirMensajePedido en src/utils/mensajesWhatsapp.js"
Task: "Crear src/components/ui/CampoTexto.jsx y CampoContrasena.jsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (Setup) y Phase 2 (Foundational), con la base creada en Supabase.
2. Phase 3 (US1).
3. **PARAR Y VALIDAR**: quickstart.md V1 en celular y escritorio.
4. Publicar o mostrar el catálogo si conviene.

### Incremental Delivery

1. Setup + Foundational → base lista.
2. US1 → catálogo navegable (MVP).
3. US2 → carrito persistente con avisos.
4. US3 → compra con sesión y pedido por WhatsApp.
5. US4 → forma de pago consolidada en finalizar compra.
6. US5 → consultas por WhatsApp.
7. Polish → accesibilidad, seguridad, documentación y validación completa.

---

## Notes

- Cada tarea se registra en su propio commit con el formato de la constitución v1.1.0:
  `T001: descripción` (por ejemplo `T024: servicio de catálogo`).
- [P] = archivos distintos y sin dependencias pendientes.
- Las tareas que tocan el mismo archivo (`src/App.jsx`, `src/main.jsx`, `DetallePrendaPage.jsx`,
  `FinalizarCompraPage.jsx`, `CarritoPage.jsx`, `mensajesWhatsapp.js` y su prueba) van en serie.
- Una funcionalidad no está terminada hasta que sus escenarios pasan en celular y escritorio
  (Principio VII).

---

## Phase 9: Change Request CR-001 — User Story 6 - Ver la disponibilidad de una prenda antes de pedirla (Priority: P1)

**Input**: spec.md §Change Request CR-001 (FR-051 a FR-059, R-003, SC-012, SC-013, US6-1 a US6-10),
plan.md §Change Request CR-001, research.md D-19 a D-24, data-model.md §1, contracts/base-de-datos.md,
contracts/whatsapp.md §4 y §5, quickstart.md §2.1, V8 y V9.

**Goal**: cada prenda muestra "Disponible" o "Agotado" en catálogo y detalle; una prenda "Agotado" no
se puede agregar al carrito ni llegar a un pedido por WhatsApp, y su consulta pide confirmación.

**Independent Test**: quickstart.md V8 y V9 en celular (360 px) y escritorio, con `CHA-001` marcada
como agotada en el panel (US6-1 a US6-10, SC-012, SC-013).

**Orden obligatorio**: la migración debe estar ejecutada en Supabase (T082) antes de publicar o
probar el código que lee `prendas.disponible` (T087); si no, la consulta del catálogo falla.

### Base de datos y datos iniciales

- [X] T081 [US6] Crear `supabase/migrations/20261215000100_disponibilidad_prendas.sql` con el SQL de contracts/base-de-datos.md §2 "CR-001": columna data-model.md `prendas.disponible`, `comment on column`, comentario de `tallas_prenda` con "Agotado" y revocación repetida de escritura para `anon` y `authenticated`; sin políticas nuevas y sin editar las migraciones de 2026-12-14 (FR-051, R-003; D-19, D-20)
- [X] T082 [US6] **Tarea manual en el panel de Supabase** según quickstart.md §2.1: ejecutar en el SQL Editor solo `supabase/migrations/20261215000100_disponibilidad_prendas.sql`; comprobar en Table Editor que `prendas.disponible` existe y que todas las filas quedaron en `true`; marcar la fila `CHA-001` con `disponible = false` y guardar; comprobar que `prendas` sigue con RLS activado y sin políticas nuevas. Anotar el resultado en el apartado "Resultados" de `specs/001-tienda-react-supabase/quickstart.md` (FR-051, R-003, US6 Independent Test; depende de T081)
- [X] T083 [P] [US6] Actualizar `supabase/seed.sql`: agregar data-model.md `prendas.disponible` a la lista de columnas y valores de `insert into public.prendas` (`false` solo para `CHA-001`, `true` para el resto), cambiar "Agotada" por "Agotado" en el encabezado y documentar `CHA-001` como caso "agotada por el dueño"; mantener `on conflict do nothing` (FR-051, FR-045; D-24; depende de T081)

### Lógica pura y textos

- [X] T084 [P] [US6] Crear `src/utils/disponibilidad.js` con `estaAgotada(prenda)`, `tallasElegibles(prenda)` y `lineaDisponible(linea, prenda)` según las reglas derivadas de data-model.md §1 (data-model.md `prendas.disponible`, `tallas_prenda.disponible`): `prenda` es el objeto de la tienda con `disponible` y `tallas`; `null` cuenta como no disponible (FR-051, FR-055; D-21)
- [X] T085 [P] [US6] Escribir `tests/unit/disponibilidad.test.js`: las cuatro combinaciones de la tabla de data-model.md §1, prenda `null` (inactiva), talla inexistente, talla con `disponible = false` en una prenda "Disponible" y `tallasElegibles` vacío para una prenda agotada (FR-051, FR-055, US6-10)
- [X] T086 [P] [US6] Agregar a `src/utils/textosFijos.js` ETIQUETA-DISPONIBLE, ETIQUETA-AGOTADO, MSJ-SIN-EXISTENCIAS, MSJ-PEDIDO-CON-AGOTADOS y ADVERTENCIA-CONSULTA-AGOTADO, copiados literalmente de spec.md "Textos fijos" (FR-052, FR-053, FR-054, FR-057, FR-058; Principio V)

### Servicios, hooks y carrito

- [X] T087 [US6] En `src/services/catalogoService.js`: agregar `disponible` a `COLUMNAS_PRENDA` (data-model.md `prendas.disponible`), exponer `disponible` en `aPrenda` y calcular `agotada` con `estaAgotada`; agregar `verificarDisponibilidad(prendaIds)` según contracts/base-de-datos.md §3 (`.in('id', prendaIds)`, tiempo máximo 8 s, error amigable en español si falla o vence) (FR-051, FR-056, FR-057; depende de T082, T084)
- [X] T088 [US6] En `src/utils/carrito.js`, `calcularResumen` usa `lineaDisponible` para decidir "No disponible"; ampliar `tests/unit/carrito.test.js`: línea de prenda agotada fuera del total y con `hayNoDisponibles = true`, y la misma línea vuelve al total con `precioCambio` cuando la prenda vuelve a estar disponible con otro precio (FR-055, US6-5, US6-8; depende de T084)
- [X] T089 [US6] En `src/hooks/useCatalogo.js`, exponer una función que reemplace en memoria las prendas devueltas por `verificarDisponibilidad` y quite las que no volvieron (inactivas), para que el carrito y finalizar compra las marquen "No disponible" sin recargar (FR-056, FR-057; depende de T087)
- [X] T090 [P] [US6] En `src/services/whatsappService.js`, agregar `prepararVentana()` según contracts/whatsapp.md §4: abre `window.open('', '_blank')` en el mismo clic con el texto "Preparando tu pedido…" y devuelve `{ abrir(url), cancelar() }`; `abrir` pone `opener = null` y navega con `location.replace`; `cancelar` cierra la pestaña; si el navegador no devolvió ventana, `abrir` recurre a `abrirWhatsApp`. `abrirWhatsApp` no cambia (FR-057; D-22, D-13)

### Interfaz: catálogo y detalle

- [X] T091 [P] [US6] Crear `src/components/prenda/EtiquetaDisponibilidad.jsx`: muestra ETIQUETA-DISPONIBLE o ETIQUETA-AGOTADO como texto con tokens de `@theme` y contraste AA, sin depender solo del color (FR-052, FR-053, FR-059; D-23; depende de T086)
- [X] T092 [US6] En `src/components/catalogo/TarjetaPrenda.jsx`, reemplazar la píldora "Agotada" por `EtiquetaDisponibilidad`, siempre visible (también "Disponible") y dentro del enlace después del precio, para que se lea nombre, precio y disponibilidad; las prendas agotadas siguen en catálogo, búsqueda y filtro y en el orden de FR-001 (FR-052, FR-059, US6-1, US6-2, US6-9; depende de T087, T091)
- [X] T093 [P] [US6] En `src/components/prenda/SelectorTalla.jsx`, para una prenda agotada mostrar todas sus tallas deshabilitadas en lugar de la píldora "Agotada" y, si no, ofrecer solo `tallasElegibles`; en `src/components/prenda/SelectorCantidad.jsx`, agregar la propiedad `deshabilitado` (FR-054, FR-051, US6-10; depende de T084)
- [X] T094 [US6] En `src/pages/DetallePrendaPage.jsx`: `EtiquetaDisponibilidad` junto al precio, en el mismo bloque; para una prenda agotada, talla y cantidad deshabilitadas, "Agregar al carrito" con `aria-disabled="true"` (sigue enfocable) y `aria-describedby` hacia MSJ-SIN-EXISTENCIAS, mostrado pegado al botón; el manejador rechaza agregar aunque se active con teclado o se entre directo a la dirección (FR-053, FR-054, FR-059, US6-3, US6-4; depende de T087, T091, T093)

### Interfaz: envío del pedido

- [X] T095 [US6] En `src/pages/FinalizarCompraPage.jsx`, aplicar el flujo de contracts/whatsapp.md §4: en el clic `prepararVentana()`, luego `verificarDisponibilidad` de las prendas del carrito; si todo está disponible, `marcarPendiente()` y `abrir(url)` con el mensaje armado de las prendas comprobadas; si alguna está agotada, inactiva o sin la talla, `cancelar()`, no guardar la marca, actualizar el catálogo con T089 y mostrar un `Aviso` de error con MSJ-PEDIDO-CON-AGOTADOS junto al botón con el enlace "Ir al carrito"; si falla o vence el tiempo, `cancelar()` y MSJ-SIN-CONEXIÓN; en todos los casos se conservan carrito y datos de entrega. Respetar la comprobación existente de `whatsappDisponible` (FR-057, FR-028, US6-6, SC-012; depende de T087, T089, T090)

### Interfaz: consulta de una prenda agotada

- [X] T096 [P] [US6] Crear `src/components/prenda/DialogoConsultaAgotado.jsx` sobre `src/components/ui/Dialogo.jsx` con `permitirEscape`: ADVERTENCIA-CONSULTA-AGOTADO y los botones "Consultar de todos modos" y "Cancelar" de al menos 44 × 44 px; Escape o tocar fuera equivalen a "Cancelar" (FR-058, US6-7; depende de T086)
- [X] T097 [US6] En `src/components/prenda/BotonConsultaWhatsApp.jsx` y su uso en `src/pages/DetallePrendaPage.jsx`, si la prenda está agotada abrir `DialogoConsultaAgotado` antes de WhatsApp: "Consultar de todos modos" llama a `abrirWhatsApp` dentro de ese clic con `construirMensajeConsulta` sin cambios; al cancelar, el foco vuelve al botón; con `whatsappDisponible` falso el botón sigue desactivado y el diálogo no aparece (FR-058, FR-030, FR-031, US6-7; depende de T072, T073, T094, T096)

### Revisión y validación

- [X] T098 [US6] Revisión de `src/` y `supabase/`: no queda "Agotada" como etiqueta (aclaración 2026-12-15); etiqueta y mensajes nuevos sin cortes en 360 px; contraste AA; foco visible y 44 × 44 px en el botón deshabilitado y en los botones del diálogo; con lector de pantalla, la tarjeta y el detalle anuncian nombre, precio y disponibilidad, y el botón deshabilitado anuncia MSJ-SIN-EXISTENCIAS (FR-059, FR-043, FR-044, FR-037, US6-9; depende de T092, T094, T097)
- [X] T099 [US6] Verificación de seguridad de CR-001 según quickstart.md §5: las 5 pruebas de contracts/base-de-datos.md §4 con la llave pública, sin sesión y con sesión de cliente (la 5.ª: cambiar `disponible` no afecta filas y las prendas agotadas se siguen leyendo); anotar en el apartado "Resultados" de `specs/001-tienda-react-supabase/quickstart.md` (FR-041, SC-011, Principio IV; D-20; depende de T082)
- [X] T100 [US6] Ejecutar `npm test` y `npm run build` sin errores y validar quickstart.md V8 y V9 en celular (360 px) y escritorio, con las mediciones SC-012 y SC-013; registrar resultados en el apartado "Resultados" de `specs/001-tienda-react-supabase/quickstart.md` (US6-1 a US6-10, SC-012, SC-013, Principio VII; depende de T081 a T099)

**Checkpoint**: quickstart.md V8 y V9 pasan; `CHA-001` y `ZAP-002` se ven "Agotado" y no llegan a
ningún pedido; la consulta de una prenda agotada pide confirmación.

### Dependencias de la fase CR-001

- Depende de las Fases 1 a 5 (ya completadas): catálogo, carrito, finalizar compra y `whatsappService`.
- T097 (consulta de una prenda agotada, FR-058) depende de T072 y T073 de la Fase 7; el resto de la
  fase se puede hacer antes que las Fases 6 a 8.
- T079 (catálogo real en el seed) debe conservar la columna `prendas.disponible` agregada en T083.
- T080 (validación final) se complementa con T100; ambas registran en el mismo apartado
  "Resultados".

```text
T081 → T082 (manual) → T087 → T089 → T095
T081 → T083
T084 → T085, T087, T088, T093
T086 → T091 → T092, T094 ; T086 → T096 → T097 (+ T072, T073)
T090 → T095
T092, T094, T097 → T098 ; T082 → T099 ; todo → T100
```

### Parallel Example: Change Request CR-001

```bash
# Después de T081:
Task: "Actualizar supabase/seed.sql con prendas.disponible (T083)"
Task: "Crear src/utils/disponibilidad.js (T084)"
Task: "Escribir tests/unit/disponibilidad.test.js (T085)"
Task: "Agregar los textos de CR-001 a src/utils/textosFijos.js (T086)"
Task: "Agregar prepararVentana() a src/services/whatsappService.js (T090)"
# Después de T086:
Task: "Crear src/components/prenda/EtiquetaDisponibilidad.jsx (T091)"
Task: "Crear src/components/prenda/DialogoConsultaAgotado.jsx (T096)"
```
