# Quickstart: Tienda Moda Local v2

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

Guía para poner la tienda en marcha y validar de punta a punta que cumple la spec. Los pasos de
validación remiten a los escenarios de aceptación de la spec en lugar de repetirlos.

## 1. Prerrequisitos

- Node.js 20 o superior y npm.
- Un proyecto de Supabase (plan gratuito) con acceso al panel.
- Un número de WhatsApp de la tienda en formato internacional (o uno de prueba).
- Navegador de escritorio con herramientas de desarrollo (para la vista de 360 px y la red "4G") y
  un celular real con WhatsApp para las pruebas de envío.

## 2. Preparar Supabase

1. **Base nueva**: en el editor SQL del panel, ejecutar en este orden:
   1. `supabase/migrations/20261214000100_esquema_catalogo.sql`
   2. `supabase/migrations/20261214000200_politicas_rls.sql`
   3. `supabase/migrations/20261215000100_disponibilidad_prendas.sql` (CR-001)
   4. `supabase/seed.sql` (necesita la migración 3: usa la columna `disponible`)
   (Con la CLI de Supabase es equivalente: `supabase db push` y luego el seed.)
2. Authentication → Providers → Email: **desactivar "Confirm email"** (D-08) y fijar la longitud
   mínima de contraseña en 8.
3. Authentication → Rate Limits: revisar que los límites de inicio de sesión y alta estén activos
   (FR-042).
4. Storage: subir las fotos al bucket `prendas` y confirmar que las `foto_url` del seed apuntan a
   ellas.
5. Project Settings → API: copiar la URL del proyecto y la **llave pública** (publishable / anon).
   **Nunca** copiar la llave secreta / `service_role`.

### 2.1 Actualizar una base existente para CR-001 (pasos manuales)

Para la base que ya tiene las migraciones de 2026-12-14 y el seed:

1. SQL Editor: ejecutar **solo** `supabase/migrations/20261215000100_disponibilidad_prendas.sql`.
   No volver a ejecutar ni editar las migraciones anteriores.
2. Table Editor → `prendas`: confirmar que existe la columna `disponible` y que todas las filas
   quedaron en `true` (FR-051).
3. Table Editor → `prendas` → fila `CHA-001`: cambiar `disponible` a `false` y guardar. Es el caso de
   prueba "agotada por el dueño" (D-24); el seed no lo aplica en una base ya cargada.
4. Database → Tables: `prendas` sigue con RLS activado y sin políticas nuevas (D-20).

**Cómo cambia el dueño la disponibilidad** (R-003): Table Editor → `prendas` → buscar la prenda por
`codigo` → columna `disponible`: `false` = "Agotado", `true` = "Disponible" → guardar. Para agotar
una sola talla, la columna `disponible` de `tallas_prenda` (sin cambios). El cliente ve el cambio al
recargar la tienda (FR-056).

## 3. Ejecutar la tienda en local

```bash
cp .env.example .env      # completar VITE_SUPABASE_URL, VITE_SUPABASE_LLAVE_PUBLICA y VITE_WHATSAPP_TIENDA
npm install
npm run dev               # abre http://localhost:5173
npm test                  # pruebas unitarias de src/utils/ (Vitest)
npm run build             # genera dist/ para publicar
```

Comprobar antes de seguir: `git status` no muestra `.env` (está en `.gitignore`) y `.env.example`
no tiene valores reales (Principio IV).

## 4. Validación de punta a punta

Cada bloque se repite en **vista de celular (360 px)** y **vista de escritorio** (Principio VII,
SC-009). Resultado esperado: todos los escenarios citados pasan tal como los describe la spec.

| # | Qué validar | Escenarios de la spec |
|---|-------------|-----------------------|
| V1 | Catálogo, filtro, búsqueda mientras se escribe, orden, detalle, prenda inactiva, siluetas de carga | US1-1 a US1-10 |
| V2 | Carrito: talla obligatoria, agrupación, tope 10, límite 20, quitar, persistencia, avisos, cambio de precio | US2-1 a US2-11 |
| V3 | Sesión: ruta protegida, inicio, alta, errores, mostrar contraseña, persistencia, cierre de sesión | US3-1 a US3-4, US3-9 a US3-17 |
| V4 | Finalizar compra y pedido por WhatsApp: validaciones, mensaje = PLANTILLA-PEDIDO, pregunta pendiente, caracteres especiales, datos no recordados | US3-5 a US3-8, US3-18 a US3-23 |
| V5 | Pago en efectivo y envío en carrito, finalizar compra y mensaje | US4-1 a US4-6, SC-006 |
| V6 | Consulta por WhatsApp y número no configurado (vaciar `VITE_WHATSAPP_TIENDA` y reiniciar) | US5-1 a US5-4 |
| V7 | Casos límite: sin conexión, categoría vacía, foto que no carga, prenda inexistente y sesión vencida en finalizar compra (al confirmar se pide iniciar sesión otra vez, no se abre WhatsApp y se conservan carrito y datos de entrega) | Edge Cases, FR-050, SC-007 |
| V8 | **CR-001** disponibilidad: etiquetas en catálogo (también al buscar y filtrar) y detalle; `CHA-001` y `ZAP-002` "Agotado" con talla, cantidad y botón deshabilitados y MSJ-SIN-EXISTENCIAS; `CAM-002` solo ofrece su talla disponible; línea del carrito "No disponible" al agotar una prenda en el panel y vuelta al total al reactivarla; advertencia de consulta (Consultar de todos modos / Cancelar / Escape); lector de pantalla | US6-1 a US6-5, US6-7 a US6-10, Edge Cases "Disponibilidad cambiada durante la visita" |
| V9 | **CR-001** bloqueo al enviar (US6-6): abrir finalizar compra con `PAN-001` en el carrito; en el panel poner `PAN-001.disponible = false`; pulsar "Enviar pedido por WhatsApp" → la pestaña en blanco se cierra, no se abre WhatsApp, aparece MSJ-PEDIDO-CON-AGOTADOS con "Ir al carrito", no aparece "¿Enviaste tu pedido?" y carrito y datos se conservan. Repetir con la red "Offline" → MSJ-SIN-CONEXIÓN. Volver `PAN-001` a `true` al terminar | US6-6, FR-057, SC-012 |

### Mediciones

- **SC-001 / SC-002**: cronometrar a 3 personas que no conozcan la tienda, en un celular.
- **SC-003**: herramientas del navegador → vista de celular, red "Fast 4G" (decisión del 2026-12-15:
  "4G" se refiere a ese perfil del navegador), caché desactivada; recargar `/` y medir hasta ver las
  primeras tarjetas con datos (< 3 s).
- **SC-008**: desde el panel, cambiar el precio de una prenda y desactivar otra; recargar la tienda
  y ver ambos cambios.
- **SC-012** (CR-001): en V9, 0 de los intentos de envío con una prenda "Agotado" abre WhatsApp.
- **SC-013** (CR-001): todas las tarjetas y el detalle muestran "Disponible" o "Agotado"; cambiar
  `disponible` de una prenda en el panel y recargar la página: el cambio se ve sin otros pasos.
- **FR-043**: revisar contraste con el inspector de accesibilidad del navegador y que los botones
  midan al menos 44 × 44 px.
- **FR-044**: recorrer catálogo → detalle → carrito → finalizar compra solo con teclado, con foco
  visible en todo momento.

## 5. Seguridad (Principio IV, SC-011)

1. Ejecutar las 5 pruebas de [contracts/base-de-datos.md](./contracts/base-de-datos.md#4-pruebas-de-contrato-manuales-con-la-llave-pública),
   sin sesión y con sesión de cliente (la 5.ª es de CR-001: cambiar `disponible` con la llave
   pública falla). Resultado: solo se leen prendas activas, las agotadas también se leen y toda
   escritura falla.
2. En el panel, Database → Tables: las tres tablas muestran RLS activado.
3. Buscar en el repositorio y en todo el historial que no exista ningún valor con forma de llave
   secreta (`sb_secret_…` o un JWT):
   `git log -p --all | grep -E "sb_secret_[A-Za-z0-9_-]{8,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}"`
   no devuelve resultados. Buscar solo las palabras `service_role` o `sb_secret` no sirve: también
   encuentra las advertencias de la propia documentación ("Nunca copiar la llave secreta…").

## 6. Publicar

`npm run build` genera `dist/`, que se sube a cualquier hosting estático. Configurar en el hosting:

- Las tres variables `VITE_*` (se leen al construir; cambiar el número de WhatsApp exige volver a
  construir y publicar, FR-031).
- Redirección de todas las rutas a `index.html` (D-03), para que `/prenda/:codigo` y
  `/finalizar-compra` funcionen al abrirlas directamente.

Tras publicar, repetir V1, V4 y V6 contra la dirección pública (el enlace de PLANTILLA-CONSULTA
debe abrir la prenda correcta).

## 7. Resultados

### CR-001 · T082: migración de disponibilidad en la base existente (2026-12-15)

- El dueño ejecutó en el SQL Editor solo `supabase/migrations/20261215000100_disponibilidad_prendas.sql`
  (§2.1 paso 1) y marcó `CHA-001` con `disponible = false` (§2.1 paso 3).
- Comprobación con la llave pública (lectura REST de `prendas`): la columna `disponible` existe;
  `CHA-001` = `false` y las otras 9 prendas activas = `true` (FR-051); `ZAP-002` sigue con 0 de 3
  tallas disponibles y `CAM-002` con 1 de 2 (casos de US6-10); `CAM-003` (inactiva) sigue sin
  leerse, así que la política de lectura de prendas activas no cambió (D-20).

### CR-001 · T098: revisión de accesibilidad y textos (2026-12-15)

- Búsqueda en `src/` y `supabase/`: "Agotada" ya no aparece como etiqueta. Solo quedan identificadores
  internos (`agotada`, `estaAgotada`) y el comentario de la migración original, que no se modifica
  porque ya se ejecutó. La descripción de `ZAP-002` que ya está guardada en la base sigue diciendo
  "Agotada": es un dato que el dueño puede corregir en el panel; `seed.sql` ya tiene el texto nuevo.
- Prueba en Edge a 360 px y a 1280 px: las etiquetas "Disponible" y "Agotado", MSJ-SIN-EXISTENCIAS,
  MSJ-PEDIDO-CON-AGOTADOS y el diálogo se ven completos, sin cortes ni desbordes horizontales.
  Contraste de las etiquetas ≥ 4.5:1.
- El foco es visible y el área táctil mide ≥ 44 × 44 px en el botón deshabilitado, los botones del
  diálogo y el enlace "Ir al carrito". Ese enlace medía 19 px y se corrigió (FR-043).
- El botón deshabilitado usa `aria-disabled`: sigue siendo enfocable y anuncia MSJ-SIN-EXISTENCIAS
  mediante `aria-describedby`. La tarjeta y el detalle exponen como texto el nombre, el precio y la
  disponibilidad (FR-059, US6-9).
- Suites de regresión: catálogo, carrito y compra pasan sin fallas. Se actualizaron sus expectativas
  de "Agotada" sin selector y de `disabled` nativo al comportamiento de CR-001.

### CR-001 · T099: seguridad (2026-12-15)

Se ejecutaron las 5 pruebas de contracts/base-de-datos.md §4 con la llave pública, mediante un script
de Node con supabase-js. Los intentos de escritura apuntan a filas inexistentes o usan valores que se
revierten, así que no se modificó ningún dato.

**Sin sesión: 15/15 OK**

1. `prendas` devuelve 10 filas, todas con `activa = true`.
2. `CAM-003` (inactiva) devuelve `null`.
3. `insert`, `update` y `delete` en `categorias`, `prendas` y `tallas_prenda` fallan con
   `42501 permission denied`: son 9 intentos.
4. Subir un PNG al bucket `prendas` falla con "new row violates row-level security policy".
5. `update prendas set disponible = false` sobre `CAM-001` falla con `42501`, y `CAM-001` sigue
   disponible. `CHA-001` se sigue leyendo con `disponible = false`.

**Con sesión de cliente: 15/15 OK**

El dueño creó una cuenta de cliente de prueba y ejecutó el mismo script en su terminal con
`PRUEBA_CORREO` y `PRUEBA_CLAVE` de esa cuenta. Las credenciales no se guardan en el repositorio.

1. `prendas` devuelve 10 filas, todas con `activa = true`.
2. `CAM-003` (inactiva) devuelve `null`.
3. `insert`, `update` y `delete` en `categorias`, `prendas` y `tallas_prenda` fallan con
   `42501 permission denied`: son 9 intentos.
4. Subir un PNG al bucket `prendas` falla con "new row violates row-level security policy".
5. `update prendas set disponible = false` sobre `CAM-001` falla con `42501`, y `CAM-001` sigue
   disponible. `CHA-001` se sigue leyendo con `disponible = false`.

Con y sin sesión se cumplen las 5 pruebas de contracts/base-de-datos.md §4 (SC-011, Principio IV).

### CR-001 · T100: validación final (2026-12-15)

- `npm test`: 7 archivos y 117 pruebas OK, entre ellas `disponibilidad.test.js` y los casos nuevos
  de `carrito.test.js`.
- `npm run build`: OK.
- V8 y V9 en Edge, a 360 px y a 1280 px, contra el catálogo real (CHA-001 marcada por el dueño):
  118 comprobaciones OK. Cubren US6-1 a US6-10, FR-057 sin conexión, FR-058 (cancelar, Escape,
  tocar fuera y regreso del foco) y FR-059 (contraste mínimo 6.8:1).
- Para no modificar la base, las pruebas simulan los cambios del dueño interceptando las respuestas:
  agotar una prenda mientras está en el carrito, agotarla en el momento de enviar y cambiar su precio.
- **SC-012**: ningún intento de envío con una prenda "Agotado" abre WhatsApp (US6-5 y US6-6), tampoco
  si se agota justo al enviar. Con todo disponible, WhatsApp se abre en la pestaña preparada con un
  solo toque, y el mensaje lleva solo prendas disponibles.
- **SC-013**: las 10 tarjetas y el detalle muestran "Disponible" o "Agotado". Un cambio de
  disponibilidad se ve con solo recargar (V9).
- Suites de regresión de las fases anteriores (catálogo, carrito y compra): sin fallas.

### Fase 8 · T075: revisión de accesibilidad y diseño (2026-12-15)

Recorrido automático en Edge, a 360 px y a 1280 px, sobre el build de producción y el catálogo
real: 146 comprobaciones OK tras dos correcciones.

- Pantallas revisadas: catálogo, catálogo sin resultados, detalle disponible (`CAM-002`) y agotado
  (`CHA-001`), prenda inexistente, página no encontrada, carrito vacío y con prendas, iniciar sesión,
  crear cuenta, finalizar compra (también con errores de validación) y el diálogo de consulta.
- **Contraste (FR-043, Principio IX)**: todo el texto activo cumple AA; el mínimo medido es 6.8:1.
  Los controles deshabilitados quedan fuera de la regla, como indica WCAG.
- **Áreas táctiles (FR-043)**: todos los botones, enlaces y controles miden al menos 44 × 44 px. Se
  corrigieron dos casos:
  - El enlace del carrito se encogía a 43 px de ancho en 360 px con la sesión iniciada
    (`IndicadorCarrito.jsx`, ahora no se encoge).
  - "Saltar al contenido" medía 24 px de alto al recibir el foco (`DisenoPrincipal.jsx`, ahora
    44 px).
- **Foco visible y teclado (FR-044)**: cada elemento tabulable de cada pantalla muestra el foco. Solo
  con teclado se llega a la tarjeta, se elige talla con las flechas, se agrega al carrito, se va al
  carrito desde el encabezado y se abre finalizar compra. En el diálogo de consulta de `CHA-001`, el
  foco entra al diálogo y, con Escape, vuelve al botón "Consultar por WhatsApp".
- **Fotos (FR-044)**: todas las fotos visibles tienen como `alt` el nombre de la prenda.
- **FR-037**: ninguna pantalla tiene desplazamiento horizontal.

### Fase 8 · T076: revisión de textos (2026-12-15)

- **Textos fijos (Principio V)**: los 14 textos de la sección "Textos fijos" de la spec coinciden
  carácter por carácter con sus constantes en `src/utils/textosFijos.js` (comparación automática).
  Se corrigió una copia literal de MSJ-SIN-CONEXIÓN en `catalogoService.js`, que ahora usa la
  constante compartida. Ningún otro archivo repite un texto fijo.
- **Precios (FR-007, Principio V)**: ningún archivo de `src/` formatea precios fuera de
  `formatearPrecio`, y todos los precios visibles siguen el formato `$1,250.00`.
- **Español y sin términos técnicos (FR-036)**: se recogieron en Edge los 157 textos distintos que
  ve o escucha el cliente: texto visible, `aria-label`, `title`, `placeholder`, `alt` y título de la
  pestaña. Se revisaron todas las pantallas y estos estados: sin resultados, prenda agotada o
  inexistente, diálogo de consulta, agregar sin talla, credenciales incorrectas, errores de
  validación, sin conexión, finalizar compra con errores y cierre de sesión. Todos están en español,
  ninguno contiene palabras en inglés ni técnicas, y los errores de los servicios se muestran
  traducidos (`authService.js`, `catalogoService.js`).
- Pendiente del dueño, ya anotado en T098: la descripción de `ZAP-002` guardada en la base todavía
  dice "Agotada". Es un dato que se corrige en el panel; `seed.sql` ya tiene el texto nuevo.

### Fase 8 · T078: seguridad, parte automática (2026-12-15)

- **Pruebas de contrato (contracts/base-de-datos.md §4)**: no se repiten aquí. Las 5 pruebas se
  ejecutaron con y sin sesión en T099 (15/15 en cada caso; ver "CR-001 · T099: seguridad").
- **Llaves secretas (Principio IV)**: el historial completo (`git log -p --all`) no contiene ningún
  valor con forma de llave secreta: ni `sb_secret_…` ni JWT. Las únicas líneas con las palabras
  `service_role` o `sb_secret` son advertencias de la documentación y de `.env.example`, así que se
  precisó el comando de §5 paso 3. `dist/` tampoco contiene llaves secretas.
- **Configuración (Principio IV)**: `.env` está en `.gitignore` y nunca se versionó; solo se versiona
  `.env.example`, sin valores reales. La llave de `.env` es la publicable (`sb_publishable_…`), apta
  para el navegador.
- **"Confirm email" desactivado (§2 paso 2, D-08)**: comprobado con la configuración pública de Auth
  (`/auth/v1/settings`): `mailer_autoconfirm = true` y el alta está permitida.
- Pendiente (manual, en el panel): RLS visible en las tres tablas (§5 paso 2), contraseña mínima de
  8 caracteres (§2 paso 2) y límites de intentos activos (§2 paso 3). La llave pública no puede leer
  estos ajustes, y probar la contraseña mínima creando una cuenta podría dejar una cuenta real en la
  base.

### Fase 8 · T080: validación final, parte automática (2026-12-15)

- `npm test`: 7 archivos y 117 pruebas OK. `npm run build`: OK. El JS pesa 524 KB, 150 KB con gzip;
  Vite avisa que pasa de 500 KB sin comprimir.
- **V1 a V7** en Edge, a 360 px y a 1280 px, contra el build de producción y el catálogo real:
  - suites de regresión V1 (64), V2 (90), V3 y V4 (126), y V5 y V6 (64, también con un build sin
    número de WhatsApp): 344 comprobaciones OK;
  - V8 y V9 repetidas después de la corrección: 118 OK;
  - T075 repetida: 146 OK.
  La suite de V5 y V6 se ajustó a CR-001: ahora espera la comprobación de disponibilidad, que es
  asíncrona, y no cuenta la pestaña en blanco preparada.
- **V7 y sesión vencida (E1)**: 28 comprobaciones OK.
  - Categoría vacía: "No hay prendas en esta categoría por ahora" con "Ver todas". Se simula
    quitando los vestidos de la respuesta, sin tocar la base.
  - Prenda sin foto: imagen de reemplazo con el nombre como `alt`.
  - Sin conexión, foto rota y prenda inexistente: ya cubiertos por la suite de V1.
  - Sesión vencida en finalizar compra: se adelantó el reloj del navegador 2 horas y el servicio
    rechazó la renovación del token.
- **Defectos encontrados y corregidos (sesión vencida)**:
  1. La sesión vencida borraba los datos de entrega, contra el caso límite y FR-050. La librería
     avisa con el mismo evento cuando el cliente cierra sesión y cuando la sesión vence. Ahora solo
     "Cerrar sesión" los borra, y lo avisa a las demás pestañas para seguir cumpliendo FR-021
     (`useSesion.jsx`).
  2. Con la sesión vencida, "Enviar pedido por WhatsApp" terminaba la comprobación de disponibilidad
     con la llave pública, abría WhatsApp y guardaba "¿Enviaste tu pedido?" sin sesión, contra FR-018
     y SC-007. Ahora el mismo toque comprueba primero que la sesión siga vigente: si venció, pide
     iniciar sesión otra vez; sin conexión, muestra MSJ-SIN-CONEXIÓN. Además, el envío no continúa
     si la pantalla ya se cerró (`authService.js`, `useSesion.jsx`, `FinalizarCompraPage.jsx`).
  Tras la corrección, al confirmar con la sesión vencida:
  - se pide iniciar sesión con `volver=/finalizar-compra`;
  - no se abre WhatsApp y no se guarda la pregunta pendiente;
  - el carrito y los datos de entrega se conservan;
  - al iniciar sesión se vuelve a finalizar compra con los datos escritos.
  "Cerrar sesión" sigue borrando los datos de entrega, también en otra pestaña, y conserva el
  carrito.
- **SC-003**, en vista de celular, sin caché y con gzip como en un hosting real (5 cargas cada uno):
  - con el perfil "Fast 4G": mediana 1.04 s (peor 1.14 s);
  - con el perfil "Slow 4G": mediana 2.95 s (peor 3.01 s), justo en el límite.
  Sin gzip, "Slow 4G" tarda 5.4 s.
  **Decisión (2026-12-15)**: SC-003 se mide con "Fast 4G" (ver §4 "Mediciones"). Con ese perfil
  **SC-003 pasa**: 1.04 s, por debajo de 3 s. "Slow 4G" queda solo como referencia.

**Pendiente de T080 (por eso sigue sin marcar en tasks.md):**

- **SC-001**: cronometrar a 3 personas que no conozcan la tienda, en un celular. Cada una debe
  encontrar una prenda concreta y abrir su detalle en menos de 30 s; las 3 deben lograrlo.
- **SC-002**: las mismas 3 personas, con cuenta y el carrito armado, deben llegar al mensaje de
  WhatsApp listo para enviar en menos de 2 min.
- **SC-008**: el dueño cambia en el panel el precio de una prenda y desactiva otra; al recargar la
  tienda se ven los dos cambios. Después se revierten.
- **WhatsApp en un celular real** (§1): un pedido y una consulta abren la aplicación de WhatsApp con
  el mensaje ya escrito. Las pruebas automáticas comprueban el enlace y el mensaje, pero no la
  aplicación.

Cuando se completen, se anotan aquí y T080 se marca como completada.
