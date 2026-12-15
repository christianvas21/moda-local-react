# Research: Tienda Moda Local v2

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-14

Cada decisión indica qué se eligió, por qué (citando la spec y la constitución) y qué alternativas
se descartaron. No quedan puntos `NEEDS CLARIFICATION` en el contexto técnico.

---

## D-01. Framework y herramienta de desarrollo: React + Vite, en JavaScript

- **Decision**: React 19 con Vite como servidor de desarrollo y empaquetador. Código en JavaScript
  (archivos `.js` / `.jsx`), sin TypeScript.
- **Rationale**: R-001 de la spec fija React por mercado, documentación y componentes reutilizables;
  cumple el Principio II. Vite arranca en segundos, recarga al instante y genera archivos estáticos
  listos para publicar, lo que encaja con el Principio III (sin servidor propio). JavaScript mantiene
  la curva baja para quien viene de la versión 1 (HTML, CSS y JavaScript) y el Principio VI se
  cubre con nombres descriptivos y módulos pequeños.
- **Alternatives considered**: Next.js (trae servidor y rutas de servidor que la constitución
  prohíbe sin enmienda); Create React App (abandonado); TypeScript (más seguridad de tipos, pero
  agrega una capa nueva para el equipo; se puede adoptar más adelante archivo por archivo).

## D-02. Estilos: Tailwind CSS 4 con tokens de diseño en `@theme`

- **Decision**: Tailwind CSS 4 con su plugin oficial de Vite. Colores, tipografías, espaciados y
  radios se definen una sola vez como tokens en `src/index.css` dentro de `@theme`.
- **Rationale**: R-001 de la spec. Las clases de Tailwind se escriben primero para celular y se
  amplían con prefijos `sm:`, `md:`, `lg:` (que son `min-width`), exactamente lo que pide el
  Principio I. Los tokens en `@theme` cumplen el Principio IX ("definirse una sola vez como tokens o
  tema") y evitan hojas de estilo grandes. No se mezcla otro sistema de estilos (Principio II).
- **Alternatives considered**: CSS Modules o CSS plano (hojas grandes, sin tokens centralizados);
  librerías de componentes con su propio sistema de estilos (mezclarían dos sistemas).

## D-03. Navegación: React Router 7 en modo declarativo

- **Decision**: React Router 7 con `BrowserRouter` y rutas declaradas en `src/App.jsx`. Las rutas y
  sus reglas de acceso están en [contracts/rutas.md](./contracts/rutas.md).
- **Rationale**: la spec necesita direcciones propias para el detalle de una prenda (enlace de la
  consulta por WhatsApp, FR-030; prenda inexistente, Edge Cases) y para finalizar compra (FR-018:
  "ni siquiera entrando directamente a su dirección"). El modo declarativo basta: no hay carga de
  datos en servidor.
- **Alternatives considered**: modo "framework" de React Router (pensado para renderizado en
  servidor, innecesario); navegación por estado sin URLs (no permite enlaces directos).
- **Nota de publicación**: como es una aplicación de una sola página, el hosting estático debe
  redirigir cualquier ruta a `index.html` (regla de "SPA fallback"); se documenta en
  [quickstart.md](./quickstart.md).

## D-04. Datos y autenticación: Supabase con `@supabase/supabase-js`

- **Decision**: un único cliente de Supabase creado en `src/services/supabaseCliente.js` con la URL
  y la llave pública leídas de variables de entorno. Todo acceso a datos y a cuentas pasa por los
  módulos de `src/services/`.
- **Rationale**: R-002 de la spec y Principio III ("todo acceso a datos y autenticación MUST hacerse
  con la librería cliente oficial"). Centralizar el cliente cumple el Principio II ("la lógica de
  acceso a datos MUST vivir fuera de los componentes visuales").
- **Llave pública**: se usa la llave publicable de Supabase (`sb_publishable_...`) o, en proyectos
  que aún no la tengan, la llave `anon` heredada; ambas están declaradas aptas para el navegador. La
  llave secreta / `service_role` nunca entra al repositorio ni al frontend (Principio IV).
- **Alternatives considered**: llamar a la API REST de Supabase con `fetch` (duplica lo que hace la
  librería oficial y la constitución exige la librería); un backend propio (prohibido, Principio III).

## D-05. Seguridad del catálogo: RLS en todas las tablas, solo lectura de lo activo

- **Decision**: RLS activado en `categorias`, `prendas` y `tallas_prenda`. Solo existen políticas
  `SELECT` para los roles `anon` y `authenticated`:
  - `categorias`: se pueden leer todas.
  - `prendas`: solo filas con `activa = true`.
  - `tallas_prenda`: solo tallas cuya prenda está activa.
  No hay políticas de `INSERT`, `UPDATE` ni `DELETE`, por lo que quedan denegadas. Además se
  revocan esos privilegios a `anon` y `authenticated` (defensa en profundidad). Detalle en
  [contracts/base-de-datos.md](./contracts/base-de-datos.md).
- **Rationale**: FR-041, FR-008 y SC-011 de la spec; Principio IV ("toda tabla MUST tener RLS" y
  "lo que no tenga una política queda denegado"). El dueño administra desde el panel de Supabase,
  que trabaja con un rol con privilegios de administrador y no depende de estas políticas
  (Assumptions de la spec: el dueño no es cliente de la tienda).
- **Alternatives considered**: filtrar `activa = true` solo en la consulta del frontend (no protege:
  cualquiera podría pedir las inactivas con la llave pública, lo que incumple FR-041).

## D-06. Archivos SQL versionados en el repositorio

- **Decision**: carpeta `supabase/` en la raíz con:
  - `supabase/migrations/20261214000100_esquema_catalogo.sql` (tablas, índices, restricciones),
  - `supabase/migrations/20261214000200_politicas_rls.sql` (RLS, políticas, revocaciones, bucket),
  - `supabase/seed.sql` (categorías y prendas de la versión 1, FR-045).
  Los archivos se pueden ejecutar en orden desde el editor SQL del panel o con la CLI de Supabase,
  que reconoce esta misma estructura de carpetas.
- **Rationale**: pedido explícito del usuario; deja trazables el esquema y la seguridad (Principio
  VIII) y hace reproducible la base para probar los criterios de aceptación (Principio VII).
- **Alternatives considered**: crear las tablas a mano en el panel (no queda registro ni se puede
  revisar en un commit).

## D-07. Fotos de las prendas: bucket público de Supabase Storage

- **Decision**: bucket `prendas` público de solo lectura, creado en la migración de políticas. El
  dueño sube las fotos desde el panel. La columna `prendas.foto_url` guarda la URL pública; puede
  quedar vacía.
- **Rationale**: mantiene datos y fotos en el mismo servicio administrado por el dueño (R-002,
  SC-008). Un bucket público permite leer sin sesión; al no crear políticas de escritura en
  `storage.objects` para `anon`/`authenticated`, nadie puede subir ni borrar fotos desde la tienda
  (Principio IV). Prenda sin foto o foto que no carga → imagen de reemplazo local
  `public/imagenes/prenda-sin-foto.svg` (Edge Cases de la spec).
- **Alternatives considered**: guardar las fotos en el repositorio (cada foto nueva exigiría volver
  a publicar la tienda, en contra de SC-008); servicio externo de imágenes (otro proveedor más).

## D-08. Inicio de sesión y alta mínima

- **Decision**:
  - Alta: `supabase.auth.signUp({ email, password })` con **"Confirm email" desactivado** en
    Authentication → Providers → Email; así el alta devuelve la sesión iniciada (FR-022).
  - Inicio: `supabase.auth.signInWithPassword`. Cierre: `supabase.auth.signOut`.
  - Largo mínimo de contraseña 8 en la configuración de Auth (y validado también en el formulario).
  - La sesión la guarda la librería en el almacenamiento del navegador y la renueva sola, por eso se
    mantiene al cerrar y abrir el navegador (FR-048). El estado de sesión se expone con
    `onAuthStateChange` desde un proveedor `SesionProvider` (hook `useSesion`).
  - Traducción de errores de Supabase a textos en español en `src/services/authService.js`:
    credenciales inválidas → "Correo o contraseña incorrectos" (FR-020); usuario ya registrado →
    mensaje que sugiere iniciar sesión (FR-022); límite de intentos (HTTP 429 /
    `over_request_rate_limit`) → MSJ-DEMASIADOS-INTENTOS (FR-042); error de red →
    MSJ-SIN-CONEXIÓN (FR-049).
- **Rationale**: FR-017 a FR-022 y FR-042 a FR-049. El límite de intentos lo aplica el propio
  servicio (límites de Auth configurables en el panel), como dice FR-042; la tienda no lo puede
  saltar.
- **Riesgo aceptado**: el mensaje de "correo ya registrado" en el alta revela que el correo existe.
  La spec lo pide así (US3-11) y el límite de intentos reduce el abuso; el inicio de sesión sí
  mantiene el mensaje genérico (FR-020).
- **Alternatives considered**: enlace mágico o proveedores sociales (fuera del alcance de la spec);
  confirmación de correo (descartada en la aclaración Q1).

## D-09. Ruta protegida de finalizar compra

- **Decision**: componente `RutaProtegida` que envuelve `/finalizar-compra`. Mientras la sesión se
  está leyendo muestra un estado de carga; sin sesión redirige a
  `/iniciar-sesion?volver=/finalizar-compra`. Tras iniciar sesión o crear cuenta se navega al valor
  de `volver` (FR-019), aceptando solo rutas internas que empiecen con `/` para evitar redirecciones
  a sitios externos.
- **Rationale**: FR-017, FR-018 y SC-007. Como finalizar compra no lee ni escribe datos protegidos
  (el pedido no se guarda, FR-023), la protección de la ruta en el navegador es suficiente para el
  requisito; no hay datos de servidor que una política deba proteger en esa pantalla.
- **Alternatives considered**: validar la sesión en un servidor (prohibido, Principio III).

## D-10. Carrito en `localStorage`

- **Decision**: el carrito se guarda en `localStorage` bajo la clave `moda-local:carrito:v1` como
  lista de líneas `{ prendaId, codigo, talla, cantidad, precioAlAgregarCentavos }`. Nombre, foto, precio
  vigente y disponibilidad se toman siempre del catálogo al mostrar (FR-014). La lógica (agregar,
  sumar con tope 10, máximo 20 líneas, cambiar cantidad, quitar, totales) es una función pura en
  `src/utils/carrito.js`, usada por el proveedor `CarritoProvider` (hook `useCarrito`).
- **Rationale**: FR-013 (se conserva al cerrar el navegador, con o sin sesión, y no depende de la
  cuenta) y Assumptions de la spec. `precioAlAgregarCentavos` permite mostrar "El precio cambió: antes $X,
  ahora $Y" (FR-014). La clave versionada permite cambiar el formato en el futuro sin romper
  carritos guardados. Contrato en [contracts/almacenamiento-local.md](./contracts/almacenamiento-local.md).
- **Alternatives considered**: guardar el carrito en la base de datos (exigiría sesión y una tabla
  con políticas; la spec dice que el carrito pertenece al dispositivo); `sessionStorage` (se pierde
  al cerrar el navegador, incumple FR-013).

## D-11. Dinero sin errores de redondeo y formato único

- **Decision**: los precios se guardan como `numeric(10,2)` en la base. En el frontend todos los
  cálculos se hacen en centavos enteros (`Math.round(precio * 100)`) y se formatean con una única
  función `formatearPrecio(centavos)` en `src/utils/formatoPrecio.js`, basada en
  `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })` → `$1,250.00`.
- **Rationale**: FR-007, FR-027 y SC-004 (100 % de coincidencia entre carrito y mensaje); Principio V
  ("usando una única función de formato compartida").
- **Alternatives considered**: sumar decimales directamente (0.1 + 0.2 ≠ 0.3; podría romper SC-004);
  formato `es-*` (usa coma decimal, distinto del formato `$1,250.00` que fija la spec).

## D-12. Búsqueda y orden del catálogo en el navegador

- **Decision**: el catálogo activo completo se pide una vez, ordenado por `creada_en` descendente
  (FR-001). El filtro por categoría y la búsqueda se aplican en el navegador sobre esa lista,
  mientras el cliente escribe. Para ignorar mayúsculas y acentos se normaliza el texto con
  `normalize('NFD')`, quitando las marcas diacríticas y pasando a minúsculas
  (`src/utils/normalizarTexto.js`).
- **Rationale**: FR-004 (resultados mientras escribe, sin mínimo, sin distinguir acentos) y la
  exclusión de paginación de la spec (hasta ~200 prendas). Filtrar en memoria es instantáneo y evita
  una consulta por cada tecla.
- **Alternatives considered**: búsqueda en la base con la extensión `unaccent` e `ilike` (una
  consulta por tecla y más SQL que mantener, sin beneficio a este tamaño).

## D-13. WhatsApp con enlace `wa.me`

- **Decision**: los mensajes se arman con funciones puras en `src/utils/mensajesWhatsapp.js`
  siguiendo PLANTILLA-PEDIDO y PLANTILLA-CONSULTA de la spec, y la dirección se construye como
  `https://wa.me/<número solo dígitos>?text=<encodeURIComponent(mensaje)>`. Se abre en una pestaña
  nueva con `window.open(url, '_blank', 'noopener')` dentro del mismo clic del cliente (para que el
  navegador no lo bloquee). Contrato en [contracts/whatsapp.md](./contracts/whatsapp.md).
- **Rationale**: pedido del usuario; FR-026, FR-030. `encodeURIComponent` codifica acentos, ñ,
  `#`, `&` y saltos de línea (`%0A`), lo que cumple FR-026 y US3-20. `wa.me` abre la aplicación en
  el celular y WhatsApp Web en escritorio (Edge Case "WhatsApp no instalado").
- **Número de la tienda**: variable `VITE_WHATSAPP_TIENDA` en formato internacional; se quitan
  `+`, espacios y guiones al construir el enlace. Si está vacía, los botones quedan desactivados
  con MSJ-WHATSAPP-NO-DISPONIBLE (FR-031).
- **Alternatives considered**: `api.whatsapp.com/send` (equivalente pero más largo); API de WhatsApp
  Business (exige servidor y cuenta comercial, prohibido por el Principio III).

## D-14. Pregunta "¿Enviaste tu pedido?" y datos de entrega

- **Decision**:
  - Antes de abrir WhatsApp se guarda en `localStorage` la marca `moda-local:pedido-pendiente:v1`.
    Mientras exista, la tienda muestra el diálogo "¿Enviaste tu pedido?" al volver a la pestaña
    (`visibilitychange`) y al abrir la tienda (FR-028, US3-19). "Sí, ya lo envié" vacía el carrito,
    borra los datos de entrega y la marca; "No, volver a intentar" solo borra la marca.
  - Los datos de entrega se guardan en `sessionStorage` (`moda-local:entrega:v1`) mientras dura
    finalizar compra, para no perderlos si la sesión vence y hay que volver a iniciar sesión. Se
    borran al confirmar el envío o al cerrar sesión (FR-021, FR-050).
- **Rationale**: la tienda no puede saber si el mensaje se envió (Assumptions); el diálogo
  persistente es la única forma de no perder carritos ni vaciarlos antes de tiempo. `sessionStorage`
  no sobrevive al cierre del navegador, así los datos personales no quedan recordados entre compras
  (FR-050, US3-21).
- **Alternatives considered**: `localStorage` para los datos de entrega (quedarían guardados si el
  cliente abandona la compra, en contra de FR-050).

## D-15. Configuración con variables de entorno

- **Decision**: tres variables con prefijo `VITE_` (las únicas que Vite expone al navegador):
  `VITE_SUPABASE_URL`, `VITE_SUPABASE_LLAVE_PUBLICA`, `VITE_WHATSAPP_TIENDA`. El repositorio
  incluye `.env.example` con valores de ejemplo no reales; `.env` y `.env.*.local` van en
  `.gitignore`. Se leen en un solo módulo, `src/services/configuracion.js`, que avisa en consola de
  desarrollo si falta alguna.
- **Rationale**: Principio IV (configuración por variables de entorno, `.env` fuera del repositorio,
  `.env.example` sin valores reales) y FR-031. Las tres son públicas por naturaleza (quedan dentro
  del paquete del navegador), por eso nunca se pone ahí una llave secreta.
- **Alternatives considered**: guardar el número de WhatsApp en la base (descartado en CHK013 de la
  revisión de la spec).

## D-16. Pruebas: verificación manual en el navegador + pruebas unitarias de lógica pura

- **Decision**:
  - Los criterios de aceptación se verifican a mano en el navegador, en vista de celular (360 px) y
    de escritorio, siguiendo [quickstart.md](./quickstart.md) (Principio VII).
  - Vitest para pruebas unitarias de las funciones puras de `src/utils/` (formato de precio,
    carrito, mensajes de WhatsApp, validaciones y normalización de texto).
- **Rationale**: el Principio VII exige criterios probables en el navegador. Las pruebas unitarias
  cubren lo que tiene metas del 100 % (SC-004, SC-005: montos y contenido del mensaje) sin agregar
  infraestructura; Vitest usa la misma configuración de Vite.
- **Alternatives considered**: pruebas de extremo a extremo con navegador automatizado (útiles, pero
  agregan herramientas que esta versión no necesita; se pueden sumar después).

## D-17. Accesibilidad y diseño

- **Decision**: paleta sobria de tokens verificada a contraste WCAG AA; botones y controles con
  `min-h-11 min-w-11` (44 px); foco visible con anillo (`focus-visible:`); `alt` de cada foto =
  nombre de la prenda; diálogos accesibles con foco atrapado y cierre con Escape; estados de carga
  con siluetas (`animate-pulse`) y estados de vacío/error con un componente común `EstadoMensaje`
  (título, texto y acción).
- **Rationale**: FR-038, FR-043, FR-044; Principios I y IX.
- **Alternatives considered**: librería de componentes accesibles completa (agrega otro sistema de
  estilos; se prefiere un `<dialog>` nativo para el único diálogo).

## D-18. Datos iniciales de la versión 1

- **Decision**: `supabase/seed.sql` carga las cinco categorías y las prendas de la versión 1 con
  código, nombre, descripción, precio, categoría, tallas y URL de foto (FR-045). Los códigos siguen
  el formato `CAT-NNN` (por ejemplo `CAM-001`, `PAN-003`).
- **Rationale**: sin datos no se pueden probar los criterios de aceptación (CHK039 de la revisión).
- **Dependencia abierta**: el código de la versión 1 no está en este repositorio. Para escribir el
  seed hay que copiar su lista de productos y sus fotos (por ejemplo en `legacy/v1/`, solo como
  referencia) o entregarla al equipo. Mientras tanto, el seed incluye al menos una prenda por
  categoría marcada como provisional, suficiente para las pruebas.

---

# Change Request CR-001: disponibilidad "Disponible" / "Agotado" (2026-12-15)

Decisiones nuevas para CR-001 (spec, sección "Change Request CR-001", FR-051 a FR-059, R-003). No
cambian D-01 a D-18: las amplían. Ninguna deja puntos `NEEDS CLARIFICATION`.

## D-19. Disponibilidad como columna booleana `prendas.disponible` en una migración nueva

- **Decision**: nueva migración `supabase/migrations/20261215000100_disponibilidad_prendas.sql` con
  `alter table public.prendas add column if not exists disponible boolean not null default true`,
  su `comment on column` y un comentario actualizado de `tallas_prenda` ("Agotado" en lugar de
  "Agotada"). Las migraciones de 2026-12-14 no se modifican.
- **Rationale**:
  - R-003 y FR-051: es "un dato más de la prenda" que el dueño cambia en el mismo panel, sin
    inventario aparte ni panel de administración (Principio III).
  - Mismo nombre y tipo que `tallas_prenda.disponible`, que el dueño ya usa: un interruptor
    verdadero/falso en el editor de tablas, sin texto que escribir ni errores de tipeo (Principio
    VI, código y datos entendibles).
  - `not null default true` deja "Disponible" tanto a las prendas nuevas como a las que ya existen
    al ejecutar la migración (FR-051, CHK002 de la revisión de CR-001). En PostgreSQL agregar una
    columna con valor por defecto constante no reescribe la tabla.
  - Una migración nueva y no editar las anteriores: las de 2026-12-14 ya se ejecutaron en Supabase;
    editarlas dejaría el repositorio distinto de la base real y rompería la trazabilidad (D-06,
    Principio VIII). `if not exists` permite volver a ejecutarla sin error.
- **Alternatives considered**: columna `text` con `check (disponibilidad in ('disponible',
  'agotado'))` (más legible en SQL, pero el dueño tendría que escribir la palabra exacta); tipo
  `enum` de PostgreSQL (difícil de cambiar después); tabla de inventario con cantidades (excluida
  por el alcance del CR y R-003).

## D-20. Seguridad: las políticas RLS no cambian

- **Decision**: no se crean ni modifican políticas. La política existente "Lectura publica de
  prendas activas" (`using (activa = true)`) cubre la nueva columna y **no** filtra por
  `disponible`, porque las prendas "Agotado" MUST seguir viéndose (FR-052). La revocación de
  `insert, update, delete, truncate` es por tabla y alcanza también a la columna nueva. La
  migración repite, como defensa en profundidad e idempotente, `revoke insert, update, delete,
  truncate on public.prendas from anon, authenticated`, y no toca `enable row level security`.
- **Rationale**: Principio IV (toda tabla con RLS; lo que no tiene política queda denegado);
  FR-041 (los clientes solo leen); SC-011. Se agrega una 5.ª prueba de contrato: cambiar
  `disponible` con la llave pública falla ([contracts/base-de-datos.md](./contracts/base-de-datos.md) §4).
- **Alternatives considered**: ocultar las prendas agotadas con la política (contradice FR-052);
  vista SQL con el estado combinado (agrega un objeto más que proteger, sin beneficio: el estado
  combinado se calcula en el navegador, D-21).

## D-21. Estado combinado calculado en una función pura `src/utils/disponibilidad.js`

- **Decision**: nuevo módulo de funciones puras, probado con Vitest (D-16):
  - `estaAgotada(prenda)` → `true` si `prenda.disponible === false` o si ninguna talla tiene
    `disponible = true` (FR-051, regla combinada de la aclaración 2026-12-15).
  - `tallasElegibles(prenda)` → `[]` si la prenda está agotada; si no, solo las tallas disponibles
    (FR-051, FR-006, Key Entities "Talla disponible").
  - `lineaDisponible(linea, prenda)` → `false` si la prenda no existe (inactiva), está agotada o
    la talla no está disponible (FR-014, FR-055).
  `catalogoService.aPrenda` lee la columna `disponible` y usa `estaAgotada` para la propiedad
  `agotada` que ya consumen las pantallas; `utils/carrito.js` (`calcularResumen`) usa
  `lineaDisponible`.
- **Rationale**: una sola definición de "Agotado" para catálogo, detalle, carrito y envío evita
  que las pantallas se contradigan (FR-055, CHK018); es lógica pura, así que se prueba sin red
  (Principio VII). Se conserva el nombre `agotada` ya usado en el código para no reescribir las
  pantallas (Principio VI).
- **Alternatives considered**: calcular el estado en cada componente (duplica la regla); columna
  generada en la base (no puede depender de otra tabla, `tallas_prenda`).

## D-22. Comprobación al enviar el pedido con una "ventana preparada" en el mismo toque

- **Decision**: al pulsar "Enviar pedido por WhatsApp" con datos válidos (FR-057):
  1. En el mismo evento de clic se abre una pestaña en blanco con `window.open('', '_blank')` y se
     escribe en ella "Preparando tu pedido…" (`whatsappService.prepararVentana()`).
  2. Se consulta la disponibilidad vigente solo de las prendas del carrito
     (`catalogoService.verificarDisponibilidad(prendaIds)`), con un tiempo máximo de 8 s.
  3. Si todas las líneas siguen disponibles: se guarda la marca de pedido pendiente, se pone
     `ventana.opener = null` y se navega la pestaña al enlace `wa.me` (`ventana.location.replace`).
  4. Si alguna prenda está "Agotado" (o inactiva o sin la talla): se cierra la pestaña, **no** se
     guarda la marca (FR-028), se muestra MSJ-PEDIDO-CON-AGOTADOS con "Ir al carrito" y se
     actualiza el catálogo en memoria para que el carrito marque las líneas "No disponible".
  5. Si la consulta falla o vence el tiempo: se cierra la pestaña y se muestra MSJ-SIN-CONEXIÓN
     (FR-057, FR-049); carrito y datos de entrega se conservan.
- **Rationale**:
  - FR-057 exige comprobar al pulsar y, a la vez, no obligar a pulsar dos veces. Abrir una pestaña
    después de esperar una respuesta de red ya no cuenta como acción directa del cliente y varios
    navegadores la bloquean (sobre todo Safari, incluido en la plataforma objetivo). La pestaña
    abierta en el mismo clic nunca se bloquea y se reutiliza.
  - Mantiene D-13: WhatsApp se abre en una pestaña nueva dentro del mismo clic. `opener = null`
    antes de navegar equivale a `noopener` (Principio IV).
  - Solo se consultan las prendas del pedido, una consulta pequeña (SC-003 no se afecta).
- **Costo aceptado**: en los casos de bloqueo o sin conexión, el cliente ve abrirse y cerrarse una
  pestaña en blanco por un instante. Son casos poco frecuentes y es preferible a perder la
  comprobación o pedir dos toques.
- **Alternatives considered**: comprobar y luego `window.open` (lo bloquea Safari); refrescar el
  catálogo cada cierto tiempo (no garantiza el estado al pulsar: falla US6-6); suscripción en tiempo
  real a `prendas` (más configuración y aún hay carrera de milisegundos); navegar la misma pestaña a
  `wa.me` (cambia D-13 y saca al cliente de la tienda).

## D-23. Interfaz del CR: etiqueta común, control deshabilitado accesible y advertencia de consulta

- **Decision**:
  - Componente nuevo `src/components/prenda/EtiquetaDisponibilidad.jsx`: texto ETIQUETA-DISPONIBLE
    o ETIQUETA-AGOTADO con tokens de `@theme` (texto oscuro sobre fondo claro, contraste AA), usado
    en `TarjetaPrenda` y en el detalle junto al precio (FR-052, FR-053, FR-059). En la tarjeta va
    dentro del enlace, después del precio, para que el lector de pantalla lea nombre, precio y
    disponibilidad en ese orden.
  - Detalle "Agotado": `SelectorTalla` muestra las tallas deshabilitadas en lugar de la píldora
    "Agotada"; `SelectorCantidad` recibe `deshabilitado`; "Agregar al carrito" usa
    `aria-disabled="true"` (sigue enfocable) y `aria-describedby` apunta a MSJ-SIN-EXISTENCIAS, que
    se muestra pegado al botón. El manejador también rechaza la acción, no solo el estilo (FR-054,
    FR-059).
  - Consulta de una prenda "Agotado": `BotonConsultaWhatsApp` (Fase 7) abre un diálogo nuevo
    `src/components/prenda/DialogoConsultaAgotado.jsx`, basado en `ui/Dialogo.jsx` con
    `permitirEscape`. "Consultar de todos modos" abre WhatsApp en ese clic (D-13); "Cancelar",
    Escape o tocar fuera lo cierran y el foco vuelve al botón (FR-058).
  - Textos nuevos en `src/utils/textosFijos.js`; "Agotada" desaparece del código (aclaración
    2026-12-15).
- **Rationale**: FR-052 a FR-054, FR-058, FR-059, FR-043, FR-044; Principios I, II (componentes
  pequeños), V (textos centralizados) y IX. Un botón con `disabled` nativo no recibe foco, así que
  su mensaje no se anunciaría; `aria-disabled` lo resuelve.
- **Alternatives considered**: ocultar el botón (el cliente no sabría por qué no puede comprar);
  `disabled` nativo con el mensaje solo visual (no cumple FR-059).

## D-24. Datos iniciales: columna nueva en el seed y un caso de prueba marcado por el dueño

- **Decision**: `supabase/seed.sql` agrega `disponible` a la inserción de prendas y marca
  `CHA-001` como `disponible = false` (tiene todas sus tallas disponibles: prueba US6-4 y US6-7).
  Se conservan `ZAP-002` (sin tallas disponibles → "Agotado", US6-10) y `CAM-002` (una talla
  agotada en una prenda "Disponible", US6-10). El encabezado del seed dice "Agotado". El seed
  sigue usando `on conflict do nothing`: no pisa lo que el dueño ya cambió en una base existente.
- **Rationale**: FR-045 (datos para probar los criterios), US6 Independent Test. Como el seed no
  actualiza filas existentes, en una base ya cargada el caso `CHA-001` se marca a mano en el panel
  ([quickstart.md](./quickstart.md) §2.1), lo que además prueba el flujo real del dueño (R-003).
- **Alternatives considered**: un `update` en el seed (al volver a ejecutarlo deshace cambios del
  dueño); poner el `update` en la migración (mezcla datos de prueba con esquema, contra D-06).
