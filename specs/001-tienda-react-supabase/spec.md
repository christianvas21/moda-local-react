# Feature Specification: Tienda Moda Local v2 (catálogo, carrito, compra por WhatsApp y pago contra entrega)

**Feature Branch**: `001-tienda-react-supabase`

**Created**: 2026-12-14

**Status**: Draft

**Change Requests**: CR-001 (2026-12-15) — indicador de disponibilidad de inventario; ver
[Change Request CR-001](#change-request-cr-001).

**Input**: User description: "Evolución de la tienda en línea de ropa Moda Local (la versión 1 se hizo
con vibecoding en HTML, CSS y JavaScript sin proceso formal). El cliente ve un catálogo de prendas
organizado por categorías (camisas, pantalones, vestidos, chaquetas y zapatos), puede buscar por
nombre y filtrar por categoría. Al abrir una prenda ve foto, precio en dólares, descripción y tallas
disponibles, y elige talla y cantidad. Puede agregar prendas a un carrito, cambiar cantidades,
quitarlas y ver el total; el carrito se conserva al volver a abrir la tienda. Requisitos de esta
versión: 1) frontend migrado a React con Tailwind CSS; 2) catálogo leído desde una base de datos
gestionada (Supabase) que administra el dueño; 3) login con correo y contraseña solo para finalizar
compra; 4) pedido y consultas por WhatsApp con mensaje ya escrito; 5) pago solo en efectivo contra
entrega, visible en carrito, finalizar compra y mensaje de WhatsApp."

## Clarifications

### Session 2026-12-14

- Q: Como no hay registro completo, ¿cómo consigue un cliente nuevo su cuenta para poder finalizar
  la compra? → A: Alta mínima en la tienda con solo correo y contraseña, con acceso inmediato y sin
  confirmación de correo.
- Q: Además de enviarse por WhatsApp, ¿el pedido debe quedar guardado en la base de datos de la
  tienda? → A: No; el pedido solo viaja en el mensaje de WhatsApp y la tienda no guarda nada.
- Q: Cuando el cliente pulsa "Enviar pedido por WhatsApp", ¿en qué momento se vacía su carrito? →
  A: Al volver, la tienda pregunta "¿Enviaste tu pedido?"; con "Sí, ya lo envié" se vacía el
  carrito y con "No, volver a intentar" se conserva.
- Q: ¿Cómo se maneja el costo de envío en el total que el cliente paga en efectivo al recibir? →
  A: El total no incluye envío; carrito, finalizar compra y mensaje de WhatsApp avisan que el costo
  de envío se coordina por WhatsApp y se paga en efectivo al recibir.
- Q: ¿La tienda debe limitar las entregas a ciertas zonas o ciudades, o acepta cualquier dirección?
  → A: Acepta cualquier dirección en texto libre; la cobertura se coordina por WhatsApp.

### Session 2026-12-15

- Q: ¿Cómo debe combinarse el nuevo estado "Disponible"/"Agotado" de la prenda con la
  disponibilidad por talla que ya existe? → A: Se combinan: la prenda es "Agotado" si el dueño la
  marca así o si ninguna de sus tallas está disponible; si está "Disponible", solo se ofrecen sus
  tallas disponibles.
- Q: ¿Qué texto debe usar la tienda en todas partes para una prenda sin existencias: "Agotado",
  como pide el CR-001, o "Agotada", como decía la spec? → A: "Agotado" en toda la tienda
  (catálogo, detalle y casos límite); reemplaza a "Agotada".
- Q: Cuando el cliente pulsa "Consultar por WhatsApp" en una prenda "Agotado", ¿la tienda debe
  bloquear la consulta o advertirle y dejarlo continuar si confirma? → A: Advertir y permitir:
  ADVERTENCIA-CONSULTA-AGOTADO con "Consultar de todos modos" y "Cancelar"; el pedido sigue
  bloqueado siempre.

## Change Request CR-001

**Fecha**: 2026-12-15 | **Solicitado por**: Product Owner | **Estado**: aclarado (sesión 2026-12-15)

### Descripción

Agregar un indicador de disponibilidad de inventario. Cada prenda muestra "Disponible" o "Agotado"
en el catálogo y en el detalle. Una prenda "Agotado" no se puede añadir al carrito: el control queda
deshabilitado con un mensaje de que no hay existencias. El flujo de WhatsApp no debe iniciarse para
una prenda "Agotado" (o debe advertir antes). La disponibilidad es un dato más de la prenda que el
dueño ya administra, sin un sistema de inventario aparte ni un panel de administración.

### Justificación

Clientes completaban pedidos por WhatsApp de productos sin existencias. El indicador evita que el
cliente arme o envíe un pedido que la tienda no puede atender.

### Alcance

- **Incluye**: estado de disponibilidad por prenda ("Disponible" / "Agotado") visible en catálogo y
  detalle; bloqueo de "Agregar al carrito" para prendas "Agotado"; bloqueo del pedido por WhatsApp
  si contiene una prenda "Agotado"; advertencia antes de consultar por WhatsApp una prenda
  "Agotado".
- **Excluye**: inventario por unidades o cantidades en existencia, reservas, avisos de reposición,
  historial de cambios de disponibilidad y cualquier panel de administración. El dueño cambia la
  disponibilidad desde el mismo panel del servicio de datos donde ya edita la prenda (R-003).

### Impacto en esta especificación

- Historia nueva: User Story 6 (escenarios US6-1 a US6-10).
- Textos fijos nuevos: ETIQUETA-DISPONIBLE, ETIQUETA-AGOTADO, MSJ-SIN-EXISTENCIAS,
  MSJ-PEDIDO-CON-AGOTADOS y ADVERTENCIA-CONSULTA-AGOTADO.
- Requisitos nuevos: FR-051 a FR-059. Restricción nueva: R-003. Criterios nuevos: SC-012 y SC-013.
- Entidades: Prenda (nuevo atributo "estado de disponibilidad") y Talla disponible (se combina con
  el estado de la prenda, FR-051).
- Casos límite: "Prenda agotada" y "Línea 'No disponible'" se ajustan a FR-051.
- Relación con la disponibilidad por talla: aclarada en la sesión 2026-12-15 (FR-051).
- Texto de la etiqueta: aclarado en la sesión 2026-12-15; "Agotado" reemplaza a "Agotada" en toda
  la tienda (ETIQUETA-AGOTADO).

## User Scenarios & Testing *(mandatory)*

Todo escenario de aceptación MUST probarse en vista de celular (360 px de ancho) y en vista de
escritorio (Principio VII). Los requisitos transversales FR-036, FR-037, FR-038, FR-039, FR-043 y
FR-044 se verifican en todos los escenarios. Los textos entre comillas que aparecen en la sección
"Textos fijos" deben coincidir exactamente.

### User Story 1 - Explorar el catálogo y ver el detalle de una prenda (Priority: P1)

Un cliente entra a la tienda desde su celular, ve las prendas organizadas por categoría (camisas,
pantalones, vestidos, chaquetas y zapatos), busca una prenda por su nombre o filtra por categoría, y
abre una prenda para ver su foto, precio en dólares, descripción y tallas disponibles.

**Why this priority**: sin catálogo no hay tienda; es lo mínimo que aporta valor (el cliente puede
conocer los productos y precios aunque todavía no compre en línea).

**Independent Test**: con los datos iniciales del catálogo cargados (FR-045), abrir la tienda en un
navegador de celular, buscar, filtrar y abrir una prenda; se comprueba que todo lo que se ve
proviene de los datos administrados por el dueño y no de datos fijos en la aplicación.

**Acceptance Scenarios**:

1. **Given** el dueño tiene prendas activas en las cinco categorías, **When** el cliente abre la
   tienda, **Then** ve las prendas con foto, nombre y precio en formato `$1,250.00`, y las cinco
   categorías disponibles como filtro.
2. **Given** el catálogo visible, **When** el cliente elige la categoría "Vestidos", **Then** solo se
   muestran vestidos, y al elegir "Todas" vuelven a verse todas las prendas.
3. **Given** existe una prenda llamada "Camisa de lino blanca", **When** el cliente escribe "lino"
   (o "LINO") en el buscador, **Then** la prenda aparece en los resultados mientras escribe, sin
   pulsar ningún botón.
4. **Given** una búsqueda sin coincidencias, **When** el cliente busca "zzzz", **Then** ve el estado
   vacío con título, texto explicativo y la acción "Limpiar búsqueda".
5. **Given** el catálogo visible, **When** el cliente abre una prenda, **Then** ve su foto, nombre,
   precio en dólares, descripción, código y las tallas disponibles para elegir.
6. **Given** el dueño cambia el precio de una prenda en la base de datos, **When** el cliente recarga
   la tienda, **Then** ve el nuevo precio sin que se haya modificado la aplicación.
7. **Given** el filtro de categoría y una búsqueda activos a la vez, **When** el cliente busca
   "lino" con la categoría "Camisas", **Then** solo ve camisas cuyo nombre contiene "lino".
8. **Given** dos prendas activas, una agregada por el dueño después de la otra, **When** el cliente
   abre el catálogo, **Then** la más reciente aparece primero.
9. **Given** una prenda que el dueño marcó como inactiva, **When** el cliente abre el enlace directo
   a esa prenda, **Then** ve "Esta prenda no está disponible" con enlace al catálogo, y la prenda no
   aparece en el catálogo ni en la búsqueda.
10. **Given** el catálogo cargando, **When** el cliente abre la tienda, **Then** ve la silueta de las
    tarjetas de prenda, no un texto "Cargando".

---

### User Story 2 - Armar el carrito (Priority: P1)

El cliente elige talla y cantidad en el detalle de una prenda, la agrega al carrito, cambia
cantidades, quita prendas y ve el subtotal por línea y el total. El carrito se conserva si cierra y
vuelve a abrir la tienda en el mismo navegador, sin necesidad de haber iniciado sesión. En el carrito
se indica claramente que el pago es solo en efectivo contra entrega y que el envío no está incluido.

**Why this priority**: es el paso previo indispensable a la compra y el cliente lo usa sin cuenta.

**Independent Test**: sin iniciar sesión, agregar dos prendas con tallas distintas, cambiar
cantidades, quitar una, cerrar el navegador, volver a abrir la tienda y verificar que el carrito y el
total se mantienen.

**Acceptance Scenarios**:

1. **Given** el detalle de una prenda, **When** el cliente intenta agregarla sin elegir talla,
   **Then** la prenda no se agrega y se le pide en español que elija una talla.
2. **Given** el cliente eligió talla M y cantidad 2, **When** pulsa "Agregar al carrito", **Then** el
   carrito muestra esa prenda, talla M, cantidad 2, su subtotal (precio × 2) y el contador del carrito
   aumenta en 2.
3. **Given** la misma prenda y talla ya está en el carrito con cantidad 8, **When** el cliente la
   agrega de nuevo con cantidad 2, **Then** la misma línea queda con cantidad 10; si la agrega con
   cantidad 3, la línea queda en 10 y ve el aviso MSJ-MAX-CANTIDAD.
4. **Given** la misma prenda en tallas distintas, **When** el cliente agrega talla S y talla L,
   **Then** aparecen como dos líneas separadas.
5. **Given** una línea en el carrito, **When** el cliente aumenta o disminuye la cantidad, **Then** el
   subtotal de la línea y el total se actualizan al instante; la cantidad nunca baja de 1 ni supera 10.
6. **Given** una línea en el carrito, **When** el cliente pulsa "Quitar", **Then** la línea desaparece
   y el total se recalcula.
7. **Given** un carrito con prendas, **When** el cliente cierra el navegador y vuelve a abrir la
   tienda en el mismo dispositivo y navegador, **Then** el carrito conserva las mismas líneas,
   tallas, cantidades y total.
8. **Given** el carrito vacío, **When** el cliente lo abre, **Then** ve el estado vacío con título,
   texto explicativo y la acción "Volver al catálogo", y no puede pasar a finalizar compra.
9. **Given** el carrito con prendas, **When** el cliente lo abre, **Then** ve AVISO-PAGO y
   AVISO-ENVÍO junto al total.
10. **Given** un carrito con 20 líneas distintas, **When** el cliente intenta agregar una prenda o
    talla nueva, **Then** no se agrega y ve el aviso MSJ-CARRITO-LLENO.
11. **Given** una prenda en el carrito cuyo precio cambió de $40.00 a $45.00, **When** el cliente
    abre el carrito, **Then** la línea usa $45.00 y muestra "El precio cambió: antes $40.00, ahora
    $45.00".

---

### User Story 3 - Finalizar la compra por WhatsApp con sesión iniciada (Priority: P2)

Con prendas en el carrito, el cliente pasa a finalizar compra. Si no ha iniciado sesión, se le pide
iniciar sesión o crear una cuenta con correo y contraseña y luego vuelve a finalizar compra. Allí
ingresa sus datos de entrega, ve el resumen del pedido y la forma de pago (efectivo contra entrega),
y al confirmar se abre una conversación de WhatsApp con la tienda con el mensaje del pedido ya
escrito.

**Why this priority**: es el cierre de la venta, pero depende del catálogo y el carrito (P1).

**Independent Test**: armar un carrito, intentar finalizar compra sin sesión (debe pedir inicio de
sesión), crear una cuenta o iniciar sesión, completar datos de entrega, confirmar y comparar el
mensaje de WhatsApp generado con PLANTILLA-PEDIDO.

**Acceptance Scenarios**:

1. **Given** un cliente sin sesión con prendas en el carrito, **When** pulsa "Finalizar compra",
   **Then** se le muestra la pantalla de inicio de sesión y no puede ver ni usar finalizar compra.
2. **Given** un cliente sin sesión, **When** intenta entrar directamente a la dirección de finalizar
   compra, **Then** es enviado a iniciar sesión.
3. **Given** la pantalla de inicio de sesión, **When** el cliente ingresa un correo o contraseña
   incorrectos, **Then** ve el mensaje "Correo o contraseña incorrectos" y sigue sin sesión.
4. **Given** credenciales válidas, **When** el cliente inicia sesión desde el flujo de compra,
   **Then** vuelve a la pantalla de finalizar compra con su carrito intacto.
5. **Given** la pantalla de finalizar compra, **When** el cliente deja vacío un dato de entrega
   obligatorio, **Then** no puede confirmar y ve en español qué dato falta.
6. **Given** datos de entrega completos, **When** el cliente pulsa "Enviar pedido por WhatsApp",
   **Then** se abre WhatsApp (aplicación en celular o versión web en escritorio) en una conversación
   con el número de la tienda y un mensaje ya escrito idéntico a PLANTILLA-PEDIDO con los datos del
   carrito y de entrega.
7. **Given** el mensaje de WhatsApp abierto, **When** el cliente revisa los montos, **Then** los
   subtotales y el total coinciden exactamente con los del carrito y usan el formato `$1,250.00`.
8. **Given** se abrió WhatsApp con el pedido, **When** el cliente vuelve a la tienda, **Then** ve
   la pregunta "¿Enviaste tu pedido?" con las opciones "Sí, ya lo envié" y
   "No, volver a intentar"; mientras no responda, el carrito no cambia.
   - Con "Sí, ya lo envié": ve una confirmación de pedido enviado, el carrito queda vacío y se
     borran los datos de entrega escritos.
   - Con "No, volver a intentar": el carrito y los datos de entrega se conservan y puede volver a
     pulsar "Enviar pedido por WhatsApp".
9. **Given** un cliente con sesión iniciada, **When** pulsa "Cerrar sesión", **Then** la sesión
   termina, finalizar compra vuelve a pedir inicio de sesión, el carrito no cambia y los datos de
   entrega escritos se borran.
10. **Given** un cliente sin cuenta en la pantalla de inicio de sesión, **When** elige
    "Crear cuenta" e ingresa un correo válido y una contraseña de 8 o más caracteres, **Then** la
    cuenta se crea, queda con la sesión iniciada sin confirmar su correo y vuelve a finalizar compra
    con su carrito intacto.
11. **Given** un correo que ya tiene cuenta, **When** el cliente intenta crear otra cuenta con él,
    **Then** ve un mensaje en español que le sugiere iniciar sesión, y no se crea una cuenta nueva.
12. **Given** la pantalla de crear cuenta, **When** el cliente ingresa una contraseña de menos de 8
    caracteres, **Then** ve en español que la contraseña debe tener al menos 8 caracteres.
13. **Given** un cliente sin sesión viendo el catálogo, **When** pulsa "Iniciar sesión" en el
    encabezado e inicia sesión, **Then** vuelve al catálogo y el encabezado muestra su correo y
    "Cerrar sesión".
14. **Given** la pantalla de inicio de sesión o de crear cuenta, **When** el cliente pulsa
    "Mostrar contraseña", **Then** ve la contraseña escrita, y al pulsar "Ocultar contraseña" vuelve
    a ocultarse; no existe un campo para repetir la contraseña.
15. **Given** varios intentos fallidos seguidos de iniciar sesión o crear cuenta, **When** el
    servicio de cuentas rechaza un nuevo intento por exceso de intentos, **Then** el cliente ve
    MSJ-DEMASIADOS-INTENTOS.
16. **Given** sin conexión o con el servicio de cuentas sin responder, **When** el cliente intenta
    iniciar sesión o crear cuenta, **Then** ve MSJ-SIN-CONEXIÓN y conserva su carrito y lo escrito
    en el formulario.
17. **Given** un cliente con sesión iniciada, **When** cierra el navegador y vuelve a abrir la
    tienda, **Then** sigue con la sesión iniciada.
18. **Given** la pantalla de finalizar compra, **When** el cliente escribe el teléfono "12-34" o
    "abc1234567", **Then** no puede confirmar y ve que el teléfono debe tener entre 7 y 15 dígitos.
19. **Given** se abrió WhatsApp con el pedido, **When** el cliente cierra la tienda sin responder
    "¿Enviaste tu pedido?" y la vuelve a abrir más tarde, **Then** la pregunta vuelve a aparecer hasta
    que la responda.
20. **Given** la dirección "Calle Peñalosa #3-2, frente a la panadería" y referencias en dos
    líneas, **When** el cliente envía el pedido, **Then** el mensaje de WhatsApp muestra la
    dirección con sus acentos, la ñ y el símbolo # tal como se escribieron, y respeta el salto de
    línea.
21. **Given** un cliente que ya envió un pedido antes, **When** vuelve a finalizar compra para un
    pedido nuevo, **Then** los campos de datos de entrega aparecen vacíos.
22. **Given** un carrito con dos líneas, **When** el cliente abre finalizar compra, **Then** el
    resumen muestra las mismas prendas, tallas, cantidades, subtotales y total que el carrito.
23. **Given** un carrito con una línea "No disponible", **When** el cliente pulsa
    "Finalizar compra", **Then** no puede continuar y se le indica que quite esa línea primero.

---

### User Story 4 - Pago en efectivo contra entrega claro en todo el flujo (Priority: P2)

El cliente entiende en todo momento que la tienda solo acepta efectivo al recibir el pedido, y que no
existe ninguna opción de pago con tarjeta o en línea.

**Why this priority**: evita pedidos de clientes que esperaban pagar con tarjeta y reclamos al
momento de la entrega.

**Independent Test**: recorrer carrito, finalizar compra y el mensaje de WhatsApp generado, y
comprobar los avisos de pago y envío en los tres lugares y la ausencia de cualquier campo o botón de
pago.

**Acceptance Scenarios**:

1. **Given** el carrito con prendas, **When** el cliente lo mira en vista de celular (360 px) y de
   escritorio, **Then** AVISO-PAGO es visible junto al total sin necesidad de abrir otro elemento.
2. **Given** la pantalla de finalizar compra, **When** el cliente la revisa, **Then** la forma de pago
   aparece como "Efectivo contra entrega" como única opción, ya seleccionada y no modificable.
3. **Given** la pantalla de finalizar compra, **When** el cliente la revisa, **Then** no existe ningún
   campo de número de tarjeta, botón de pago en línea ni otra forma de pago.
4. **Given** el mensaje de WhatsApp generado, **When** el cliente lo lee, **Then** contiene
   LÍNEA-PAGO.
5. **Given** la pantalla de finalizar compra, **When** el cliente ve el total, **Then** ve
   AVISO-PAGO-TOTAL con el monto del total.
6. **Given** carrito, finalizar compra y el mensaje de WhatsApp, **When** el cliente revisa cada
   uno, **Then** en los tres aparece AVISO-ENVÍO y el total es solo la suma de los subtotales de las
   prendas.

---

### User Story 5 - Consultar una prenda por WhatsApp (Priority: P3)

Desde el detalle de una prenda, el cliente pulsa "Consultar por WhatsApp" y se abre una conversación
con la tienda con un mensaje ya escrito sobre esa prenda, sin necesidad de iniciar sesión ni de
tener nada en el carrito.

**Why this priority**: mejora la conversión resolviendo dudas, pero la tienda funciona sin ella.

**Independent Test**: abrir el detalle de una prenda sin sesión, pulsar "Consultar por WhatsApp" y
comparar el mensaje generado con PLANTILLA-CONSULTA.

**Acceptance Scenarios**:

1. **Given** el detalle de la prenda "Vestido floral", **When** el cliente pulsa
   "Consultar por WhatsApp", **Then** se abre WhatsApp con el número de la tienda y un mensaje
   idéntico a PLANTILLA-CONSULTA, con el nombre, el precio en dólares, el código de la prenda y el
   enlace a su detalle; al abrir ese enlace se ve la misma prenda.
2. **Given** el cliente eligió una talla antes de consultar, **When** pulsa
   "Consultar por WhatsApp", **Then** el mensaje incluye también la talla elegida; si no eligió
   talla, el mensaje no incluye esa parte.
3. **Given** un cliente sin sesión, **When** pulsa "Consultar por WhatsApp", **Then** la consulta se
   abre igual, sin pedir inicio de sesión.
4. **Given** la tienda publicada sin número de WhatsApp configurado, **When** el cliente ve el
   detalle de una prenda o la pantalla de finalizar compra, **Then** los botones de WhatsApp están
   desactivados, se muestra MSJ-WHATSAPP-NO-DISPONIBLE y no se puede confirmar el pedido.

---

### User Story 6 - Ver la disponibilidad de una prenda antes de pedirla (Priority: P1) — CR-001

El cliente ve en el catálogo y en el detalle si cada prenda está "Disponible" o "Agotado". Una
prenda "Agotado" no se puede agregar al carrito ni llegar a un pedido por WhatsApp, y antes de
consultarla por WhatsApp el cliente recibe una advertencia.

**Why this priority**: evita pedidos de productos sin existencias, el problema que motivó CR-001, y
afecta al catálogo y al carrito, que son P1.

**Independent Test**: en el panel del servicio de datos, marcar una prenda como "Agotado" y otra como
"Disponible"; recargar la tienda y comprobar las etiquetas, el botón deshabilitado, el carrito y los
dos flujos de WhatsApp. Para US6-6, abrir finalizar compra, cambiar la prenda a "Agotado" en el panel
y después pulsar "Enviar pedido por WhatsApp".

**Acceptance Scenarios**:

1. **Given** una prenda "Disponible" y otra "Agotado", **When** el cliente ve el catálogo, **Then**
   cada tarjeta muestra ETIQUETA-DISPONIBLE o ETIQUETA-AGOTADO como texto, no solo con color.
2. **Given** el catálogo con prendas "Agotado", **When** el cliente busca por nombre o filtra por
   categoría, **Then** las prendas "Agotado" siguen apareciendo en los resultados con su etiqueta.
3. **Given** el detalle de una prenda "Disponible", **When** el cliente lo abre, **Then** ve
   ETIQUETA-DISPONIBLE junto al precio y puede elegir talla y cantidad y agregarla al carrito.
4. **Given** el detalle de una prenda "Agotado", **When** el cliente lo abre, **Then** ve
   ETIQUETA-AGOTADO junto al precio, el control "Agregar al carrito" está deshabilitado y junto a él
   se muestra MSJ-SIN-EXISTENCIAS; ni con el mouse, ni con el teclado, ni con un toque la prenda
   llega al carrito.
5. **Given** una prenda en el carrito que el dueño marca como "Agotado", **When** el cliente abre el
   carrito, **Then** la línea se marca "No disponible", queda fuera del total y no se puede finalizar
   compra hasta quitarla.
6. **Given** el cliente en finalizar compra y una prenda de su pedido que el dueño marca como
   "Agotado" después de abrir esa pantalla, **When** pulsa "Enviar pedido por WhatsApp", **Then**
   WhatsApp no se abre, ve MSJ-PEDIDO-CON-AGOTADOS y su carrito y datos de entrega se conservan.
7. **Given** el detalle de una prenda "Agotado", **When** el cliente pulsa
   "Consultar por WhatsApp", **Then** antes de abrir WhatsApp ve ADVERTENCIA-CONSULTA-AGOTADO con las
   opciones "Consultar de todos modos" (abre la consulta con PLANTILLA-CONSULTA) y "Cancelar" (no
   abre WhatsApp).
8. **Given** una prenda "Agotado" que el dueño vuelve a marcar como "Disponible", **When** el cliente
   recarga la tienda, **Then** ve ETIQUETA-DISPONIBLE, puede agregarla al carrito y las líneas que
   estaban "No disponible" por esa causa vuelven a contar en el total.
9. **Given** un lector de pantalla, **When** recorre una tarjeta del catálogo o el detalle, **Then**
   anuncia la disponibilidad de la prenda junto a su nombre o precio.
10. **Given** una prenda marcada "Disponible" por el dueño con alguna talla no disponible, **When**
    el cliente abre su detalle, **Then** solo puede elegir las tallas disponibles; si ninguna talla
    está disponible, la prenda se muestra con ETIQUETA-AGOTADO en el catálogo y el detalle y se
    comporta como "Agotado" (US6-4, US6-7).

---

### Edge Cases

- **Catálogo no disponible**: si no se pueden cargar las prendas (sin conexión o servicio caído), el
  cliente ve el estado de error con título, texto explicativo y la acción "Reintentar", no una
  pantalla en blanco.
- **Categoría vacía**: si una categoría no tiene prendas activas, al filtrarla se muestra el estado
  vacío "No hay prendas en esta categoría por ahora" con la acción "Ver todas".
- **Prenda sin foto o foto que no carga**: en ambos casos se muestra la misma imagen de reemplazo
  neutra con el nombre de la prenda.
- **Prenda agotada** (FR-051, CR-001): una prenda activa que el dueño marcó "Agotado" o que no tiene
  ninguna talla disponible se muestra como **"Agotado"** (ETIQUETA-AGOTADO; antes "Agotada") en el
  catálogo y el detalle, y no se puede
  agregar al carrito.
- **Disponibilidad cambiada durante la visita** (CR-001): si el dueño marca una prenda como "Agotado"
  mientras el cliente la tiene en el detalle, el carrito o finalizar compra, el cambio se aplica al
  recargar o, a más tardar, al pulsar "Enviar pedido por WhatsApp" (FR-057), que nunca abre un
  pedido con prendas "Agotado".
- **Línea "No disponible"**: si al abrir el carrito una prenda guardada ya no está activa, está
  "Agotado" (FR-055) o la talla elegida ya no está disponible, la línea se marca como
  **"No disponible"**, no cuenta en el total y
  no se puede finalizar compra hasta quitarla. Como etiqueta, "Agotado" se usa solo en catálogo y
  detalle, y "No disponible" solo en líneas del carrito; los mensajes pueden usar el verbo
  "agotarse" (por ejemplo MSJ-PEDIDO-CON-AGOTADOS).
- **Cambio de precio con el carrito guardado**: el carrito siempre muestra y suma el precio vigente
  del catálogo; si cambió desde que se agregó, se muestra junto a la línea
  "El precio cambió: antes $X, ahora $Y".
- **Prenda inexistente o inactiva**: abrir la dirección de una prenda que no existe o está inactiva
  muestra "Esta prenda no está disponible" con enlace al catálogo.
- **WhatsApp no instalado**: en escritorio o en celulares sin la aplicación se abre la versión web de
  WhatsApp; el mensaje es el mismo.
- **Límites del carrito**: máximo 10 unidades por línea y 20 líneas distintas; superar cualquiera de
  los dos muestra MSJ-MAX-CANTIDAD o MSJ-CARRITO-LLENO, sin perder lo que ya estaba en el carrito.
- **Sesión vencida**: si la sesión expira mientras el cliente está en finalizar compra, al confirmar
  se le pide iniciar sesión otra vez sin perder el carrito ni los datos de entrega escritos.
- **Pregunta pendiente**: la pregunta "¿Enviaste tu pedido?" sin responder se guarda en el
  dispositivo y reaparece al volver a abrir la tienda. Se refiere a un pedido que ya se abrió en
  WhatsApp, así que no depende de la disponibilidad actual; si el cliente responde "No, volver a
  intentar" y alguna prenda está "Agotado", se aplican FR-055 y FR-029 (CR-001).
- **Búsqueda con acentos o mayúsculas**: "cafe", "Café" y "CAFÉ" encuentran las mismas prendas.
- **Caracteres especiales en el mensaje**: acentos, ñ, símbolos (#, &, /) y saltos de línea escritos
  por el cliente llegan intactos al mensaje de WhatsApp.

## Requirements *(mandatory)*

### Textos fijos

Estos textos se usan exactamente como aparecen aquí; los requisitos y escenarios los citan por su
nombre. `{...}` indica un dato que se reemplaza.

- **AVISO-PAGO**: "Pago solo en efectivo contra entrega. No aceptamos tarjetas ni pagos en línea."
- **AVISO-PAGO-TOTAL**: "Pagarás {total} en efectivo al recibir tu pedido."
- **AVISO-ENVÍO**: "El costo de envío se coordina por WhatsApp y se paga en efectivo al recibir."
- **LÍNEA-PAGO**: "Forma de pago: efectivo contra entrega"
- **MSJ-MAX-CANTIDAD**: "Máximo 10 unidades por prenda y talla."
- **MSJ-CARRITO-LLENO**: "El carrito admite hasta 20 prendas distintas."
- **MSJ-DEMASIADOS-INTENTOS**: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo."
- **MSJ-SIN-CONEXIÓN**: "No pudimos conectar. Revisa tu conexión e inténtalo de nuevo."
- **MSJ-WHATSAPP-NO-DISPONIBLE**: "Por ahora no podemos recibir pedidos por WhatsApp."
- **ETIQUETA-DISPONIBLE** (CR-001): "Disponible"
- **ETIQUETA-AGOTADO** (CR-001): "Agotado" (único texto para una prenda sin existencias en toda la
  tienda; reemplaza a "Agotada")
- **MSJ-SIN-EXISTENCIAS** (CR-001): "No hay existencias de esta prenda por ahora."
- **MSJ-PEDIDO-CON-AGOTADOS** (CR-001): "Una o más prendas de tu pedido se agotaron. Quítalas del
  carrito para continuar."
- **ADVERTENCIA-CONSULTA-AGOTADO** (CR-001): "Esta prenda está agotada. Puedes consultar por WhatsApp
  si volverá a estar disponible, pero por ahora no podemos venderla."
- **PLANTILLA-PEDIDO** (cada bloque en su propia línea; "Referencias" solo si el cliente las
  escribió; una línea numerada por cada línea del carrito):

  ```text
  Hola, Moda Local. Quiero hacer este pedido:

  1. {nombre} — Talla {talla} — Cantidad {cantidad} — Subtotal {subtotal}
  2. ...

  Total: {total} (no incluye envío)

  Datos de entrega:
  Nombre: {nombre completo}
  Teléfono: {teléfono}
  Dirección: {dirección}
  Referencias: {referencias}

  Forma de pago: efectivo contra entrega
  El costo de envío se coordina por WhatsApp y se paga en efectivo al recibir.
  ```

- **PLANTILLA-CONSULTA** ("Talla" solo si el cliente la eligió):

  ```text
  Hola, Moda Local. Quiero consultar por esta prenda: {nombre} — {precio} — Talla: {talla} — Código: {código} — {enlace al detalle}
  ```

### Functional Requirements

**Catálogo**

- **FR-001**: La tienda MUST mostrar las prendas activas leyéndolas de los datos que administra el
  dueño; ninguna prenda, precio ni categoría MUST estar escrita de forma fija en la aplicación. Las
  prendas se ordenan de la más reciente a la más antigua y se muestran todas a la vez, sin
  paginación.
- **FR-002**: La tienda MUST organizar las prendas en las categorías camisas, pantalones, vestidos,
  chaquetas y zapatos, también administradas por el dueño.
- **FR-003**: El cliente MUST poder filtrar el catálogo por una categoría o ver todas.
- **FR-004**: El cliente MUST poder buscar prendas por nombre con coincidencia parcial, sin
  distinguir mayúsculas ni acentos; los resultados se actualizan mientras el cliente escribe, sin
  mínimo de caracteres, y con el buscador vacío se ven todas las prendas. La búsqueda MUST
  combinarse con el filtro de categoría activo.
- **FR-005**: Cada prenda del catálogo MUST mostrar foto, nombre y precio.
- **FR-006**: El detalle de una prenda MUST mostrar foto, nombre, precio, descripción, código y
  tallas disponibles, y permitir elegir una talla y una cantidad entre 1 y 10.
- **FR-007**: Todos los precios MUST mostrarse en dólares estadounidenses con el formato `$1,250.00`.
- **FR-008**: Solo las prendas marcadas como activas por el dueño MUST ser visibles para los clientes
  (ver FR-041: es una restricción de acceso a los datos, no solo de presentación).
- **FR-041**: Los clientes, con o sin sesión, MUST poder **solo leer** categorías y prendas
  **activas** (con sus tallas). MUST NOT poder crear, modificar ni borrar ningún dato del catálogo, ni
  leer prendas inactivas aunque las pidan directamente. Solo el dueño modifica el catálogo, desde el
  panel del servicio de datos.
- **FR-045**: Esta funcionalidad MUST incluir la carga inicial del catálogo con las cinco categorías
  y las prendas de la versión 1 (con foto, precio, descripción, código y tallas), necesaria para
  probar los criterios de aceptación.

**Carrito**

- **FR-009**: El cliente MUST poder agregar una prenda al carrito solo después de elegir una talla
  disponible.
- **FR-010**: El carrito MUST agrupar en una sola línea la misma prenda en la misma talla, y separar
  en líneas distintas la misma prenda en tallas distintas.
- **FR-011**: El cliente MUST poder cambiar la cantidad de cada línea (entre 1 y 10) y quitar líneas.
  Al volver a agregar la misma prenda y talla, la cantidad se suma hasta un máximo de 10; si la suma
  pasaría de 10, la línea queda en 10 y se muestra MSJ-MAX-CANTIDAD. El carrito admite como máximo
  20 líneas; una línea nueva por encima de ese límite no se agrega y se muestra MSJ-CARRITO-LLENO.
- **FR-012**: El carrito MUST mostrar por línea foto, nombre, talla, cantidad, precio unitario y
  subtotal, y el total del pedido; los montos se recalculan al instante ante cualquier cambio.
- **FR-013**: El carrito MUST conservarse en el mismo dispositivo y navegador al cerrar y volver a
  abrir la tienda, con o sin sesión iniciada. El carrito pertenece al dispositivo, no a la cuenta:
  MUST NOT cambiar al iniciar sesión, cerrar sesión ni entrar con otra cuenta.
- **FR-014**: El carrito MUST usar los precios y la disponibilidad vigentes del catálogo, marcar como
  "No disponible" las líneas cuya prenda o talla ya no esté disponible (excluyéndolas del total) y
  mostrar "El precio cambió: antes $X, ahora $Y" en las líneas cuyo precio cambió.
- **FR-015**: El catálogo y el carrito MUST poder usarse sin iniciar sesión.
- **FR-016**: Se MUST mostrar en todo momento un indicador con la cantidad de prendas en el carrito.

**Inicio de sesión**

- **FR-017**: El cliente MUST iniciar sesión con correo y contraseña para acceder a finalizar compra;
  ninguna otra pantalla requiere sesión.
- **FR-018**: Un cliente sin sesión MUST NOT poder ver ni completar finalizar compra, ni siquiera
  entrando directamente a su dirección.
- **FR-019**: Tras iniciar sesión o crear cuenta, el cliente MUST volver a la pantalla desde la que
  llegó (finalizar compra si venía del flujo de compra) con su carrito intacto.
- **FR-020**: Ante credenciales incorrectas se MUST mostrar un mensaje genérico en español que no
  revele si el correo existe.
- **FR-021**: El cliente MUST poder cerrar sesión. Al cerrar sesión se MUST borrar cualquier dato de
  entrega escrito en el dispositivo.
- **FR-022**: Desde la pantalla de inicio de sesión, el cliente MUST poder crear una cuenta con solo
  correo y contraseña (alta mínima): sin confirmación de correo y con la sesión iniciada al terminar
  el alta. La contraseña MUST tener al menos 8 caracteres; si el correo ya tiene cuenta o tiene un
  formato inválido, se muestra un mensaje en español y no se crea la cuenta.
- **FR-023**: Quedan fuera de esta versión: registro completo (datos de perfil, confirmación de
  correo), recuperación de contraseña, roles de usuario, perfil del cliente, historial de pedidos y
  cualquier registro de pedidos en la base de datos: la tienda MUST NOT guardar pedidos ni datos de
  entrega; el pedido existe solo como mensaje de WhatsApp.
- **FR-042**: Ante demasiados intentos seguidos de iniciar sesión o crear cuenta, la tienda MUST
  mostrar MSJ-DEMASIADOS-INTENTOS. El límite de intentos lo aplica el servicio de cuentas; la tienda
  MUST NOT ofrecer una forma de saltarlo.
- **FR-046**: El encabezado MUST mostrar siempre "Iniciar sesión" al cliente sin sesión, y su correo
  junto a "Cerrar sesión" al cliente con sesión. "Crear cuenta" se ofrece desde la pantalla de
  inicio de sesión.
- **FR-047**: Los formularios de inicio de sesión y de crear cuenta MUST tener un solo campo de
  contraseña con el botón "Mostrar contraseña" / "Ocultar contraseña"; no se pide repetir la
  contraseña.
- **FR-048**: La sesión MUST mantenerse al cerrar y volver a abrir el navegador, hasta que el cliente
  cierre sesión o la sesión venza.
- **FR-049**: Si el servicio de cuentas no responde o no hay conexión, la tienda MUST mostrar
  MSJ-SIN-CONEXIÓN y conservar el carrito y lo escrito en el formulario.

**Finalizar compra y WhatsApp**

- **FR-024**: Finalizar compra MUST pedir los datos de entrega: nombre completo, teléfono,
  dirección de entrega y, opcionalmente, referencias o indicaciones; nombre, teléfono y dirección
  son obligatorios. El teléfono es válido si tiene entre 7 y 15 dígitos; puede empezar con `+` y
  contener espacios y guiones; no se exige un país. La dirección es texto libre: la tienda MUST NOT
  restringir zonas ni ciudades de entrega; la cobertura se coordina por WhatsApp.
- **FR-025**: Finalizar compra MUST mostrar el resumen del pedido (prendas, tallas, cantidades,
  subtotales y total) igual al del carrito.
- **FR-026**: Al confirmar, la tienda MUST abrir una conversación de WhatsApp con el número de la
  tienda y un mensaje ya escrito idéntico a PLANTILLA-PEDIDO. Los acentos, la ñ, los símbolos y los
  saltos de línea escritos por el cliente MUST llegar intactos al mensaje.
- **FR-027**: Los montos del mensaje de WhatsApp MUST coincidir exactamente con los del carrito y
  usar el formato de dólares de FR-007.
- **FR-028**: Tras abrir WhatsApp con el pedido, la tienda MUST preguntar "¿Enviaste tu pedido?" con
  las opciones "Sí, ya lo envié" (muestra la confirmación, vacía el carrito y borra los datos de
  entrega escritos) y "No, volver a intentar" (conserva carrito y datos de entrega). El carrito MUST
  NOT vaciarse sin esa confirmación del cliente. Si el cliente cierra la tienda sin responder, la
  pregunta MUST quedar guardada en el dispositivo y reaparecer al volver a abrirla.
- **FR-029**: No se MUST poder finalizar compra con el carrito vacío o con líneas "No disponible".
- **FR-030**: Desde el detalle de una prenda, el cliente MUST poder abrir una consulta por WhatsApp
  con un mensaje ya escrito idéntico a PLANTILLA-CONSULTA. La referencia de la prenda es su código y
  el enlace a su detalle; esta consulta no requiere sesión.
- **FR-031**: El número de WhatsApp de la tienda MUST definirse en la configuración de la tienda
  (variable de entorno), en formato internacional y sin escribirse en el código: cambiarlo no exige
  modificar código, pero sí volver a publicar la tienda. Si no está configurado, los botones de
  WhatsApp MUST aparecer desactivados con MSJ-WHATSAPP-NO-DISPONIBLE y no se puede confirmar el
  pedido.
- **FR-050**: Los datos de entrega MUST NOT recordarse entre compras: se conservan solo mientras dura
  finalizar compra (también tras "No, volver a intentar" o una sesión vencida) y se borran al
  responder "Sí, ya lo envié" o al cerrar sesión.

**Pago en efectivo contra entrega**

- **FR-032**: La única forma de pago MUST ser efectivo contra entrega; la tienda MUST NOT ofrecer ni
  pedir datos de tarjeta ni pagos en línea.
- **FR-033**: El carrito MUST mostrar AVISO-PAGO junto al total.
- **FR-034**: Finalizar compra MUST mostrar "Efectivo contra entrega" como forma de pago única, ya
  seleccionada y no modificable, junto con AVISO-PAGO-TOTAL.
- **FR-035**: El mensaje de WhatsApp del pedido MUST incluir LÍNEA-PAGO.
- **FR-040**: El total del pedido MUST NOT incluir costo de envío. Carrito, finalizar compra y
  mensaje de WhatsApp MUST mostrar AVISO-ENVÍO.

**Generales**

- **FR-036**: Todo texto visible MUST estar en español, incluidos los mensajes de error, que no
  deben contener términos técnicos.
- **FR-037**: Todas las pantallas MUST poder usarse en 360 px de ancho sin desplazamiento horizontal,
  y adaptarse a tableta y escritorio.
- **FR-038**: Los estados de vacío y error de catálogo, carrito y finalizar compra MUST tener título,
  texto explicativo y una acción (reintentar, limpiar búsqueda, ver todas o volver al catálogo).
  Mientras carga, el catálogo MUST mostrar la silueta de las tarjetas de prenda y no un texto suelto.
- **FR-039**: La tienda MUST conservar las funciones de la versión 1 descritas en esta
  especificación (catálogo, búsqueda, filtro, detalle, carrito persistente).
- **FR-043**: El contraste del texto MUST cumplir como mínimo WCAG AA, y todo botón, enlace o control
  táctil MUST tener un área de al menos 44 × 44 px.
- **FR-044**: Cada foto de prenda MUST tener como texto alternativo el nombre de la prenda, y todo
  control MUST poder usarse con teclado con el foco visible.

**Disponibilidad de la prenda (CR-001)**

- **FR-051**: Cada prenda MUST tener un estado de disponibilidad, "Disponible" o "Agotado", que el
  dueño cambia desde el mismo panel del servicio de datos donde ya edita la prenda, como un dato más
  de la prenda (R-003). Una prenda nueva MUST quedar "Disponible" si el dueño no indica otra cosa,
  y las prendas que ya existen en el catálogo MUST quedar "Disponible" al agregarse este dato.
  El estado que ve el cliente combina los dos datos: la prenda es "Agotado" si el dueño la marcó
  "Agotado" o si ninguna de sus tallas está disponible; en otro caso es "Disponible" y solo se
  ofrecen sus tallas disponibles (FR-006). La disponibilidad por talla se conserva sin cambios.
- **FR-052**: Cada tarjeta del catálogo MUST mostrar ETIQUETA-DISPONIBLE o ETIQUETA-AGOTADO según el
  estado de la prenda. Las prendas "Agotado" MUST seguir apareciendo en el catálogo, la búsqueda y
  el filtro.
- **FR-053**: El detalle de la prenda MUST mostrar ETIQUETA-DISPONIBLE o ETIQUETA-AGOTADO junto al
  precio: inmediatamente al lado o debajo de él, en el mismo bloque, y leída justo después del
  precio.
- **FR-054**: Para una prenda "Agotado", el control "Agregar al carrito" MUST estar deshabilitado y
  acompañado de MSJ-SIN-EXISTENCIAS, pegado al control, visible sin desplazarse y asociado a él; los
  selectores de talla y cantidad MUST verse pero estar deshabilitados. La tienda MUST NOT agregarla
  al carrito por ningún medio: mouse, teclado, toque, entrando directo a su dirección o volviendo
  atrás en el navegador. Si el detalle se cargó cuando la prenda estaba "Disponible" y el dueño la
  marca "Agotado" antes de recargar, la prenda puede llegar al carrito, pero su línea queda
  "No disponible" (FR-055) y el pedido se bloquea al enviarlo (FR-057).
- **FR-055**: Una línea del carrito cuya prenda esté "Agotado" MUST tratarse como "No disponible"
  según FR-014 (fuera del total) y MUST impedir finalizar compra según FR-029. Si la prenda vuelve a
  estar "Disponible", la línea MUST usar el precio vigente y mostrar el aviso de cambio de precio de
  FR-014 si el precio cambió desde que se agregó.
- **FR-056**: La disponibilidad MUST tomarse siempre del catálogo vigente: un cambio del dueño se ve
  en catálogo, detalle y carrito con solo recargar (SC-008). "Recargar" significa volver a cargar la
  página en el navegador o volver a abrir la tienda, sin otros pasos.
- **FR-057**: Al pulsar "Enviar pedido por WhatsApp", la tienda MUST comprobar la disponibilidad
  vigente de las prendas del pedido. Si alguna está "Agotado", MUST NOT abrir WhatsApp, MUST mostrar
  MSJ-PEDIDO-CON-AGOTADOS como aviso de error junto al botón de envío, con el enlace "Ir al carrito"
  (donde las líneas afectadas se ven "No disponible"), MUST conservar el carrito y los datos de
  entrega y MUST NOT guardar la pregunta "¿Enviaste tu pedido?" (FR-028). Si la disponibilidad no
  se puede comprobar (sin conexión o error del servicio de datos), MUST mostrar MSJ-SIN-CONEXIÓN,
  MUST NOT abrir WhatsApp y MUST conservar el carrito y los datos de entrega (como FR-049). La
  comprobación MUST NOT obligar al cliente a pulsar dos veces: si ninguna prenda está "Agotado",
  WhatsApp se abre con ese mismo toque (FR-026); cómo se logra lo decide el plan.
- **FR-058**: Al pulsar "Consultar por WhatsApp" en una prenda "Agotado", la tienda MUST mostrar
  ADVERTENCIA-CONSULTA-AGOTADO antes de abrir WhatsApp, con las opciones "Consultar de todos modos"
  (abre la consulta según FR-030 y PLANTILLA-CONSULTA, sin cambios) y "Cancelar" (no abre WhatsApp).
  La advertencia es un diálogo: cerrarlo con Escape o tocando fuera equivale a "Cancelar", y al
  cerrarse sin consultar el foco MUST volver al botón "Consultar por WhatsApp".
- **FR-059**: La disponibilidad MUST comunicarse con texto y no solo con color, cumplir el contraste
  de FR-043 y ser anunciada por lectores de pantalla junto a la prenda: en la tarjeta y en el
  detalle se anuncian el nombre, el precio y después ETIQUETA-DISPONIBLE o ETIQUETA-AGOTADO; el
  control deshabilitado MUST mantener su mensaje visible y asociado, y anunciar MSJ-SIN-EXISTENCIAS
  (FR-044).

### Restricciones de la versión (decisiones de negocio)

Estas decisiones las fija el negocio para esta versión y la constitución exige justificarlas; su
detalle técnico se documenta en el plan.

- **R-001 — Framework de la interfaz**: la tienda se reconstruye con React y Tailwind CSS.
  Justificación: React es el framework más usado del mercado, con más documentación y talento
  disponible, y sus componentes reutilizables facilitan mantener y hacer crecer la tienda; Tailwind
  permite un diseño moderno y consistente rápidamente, sin hojas de estilo grandes, y encaja con el
  principio de celular primero.
- **R-002 — Datos y autenticación**: el catálogo y las cuentas de clientes viven en Supabase,
  administrado por el dueño. Justificación: ofrece base de datos y autenticación en un mismo
  servicio, con plan gratuito, seguridad por filas y librería oficial para el navegador, sin
  construir un backend propio.
- **R-003 — Disponibilidad sin inventario aparte (CR-001)**: la disponibilidad es un dato más de
  la prenda en el catálogo que el dueño ya administra; no se crea un sistema de inventario por
  unidades ni un panel de administración. Justificación: resuelve los pedidos de productos sin
  existencias con el menor cambio posible y sin agregar herramientas que el dueño deba aprender;
  mantiene el Principio III (servicio gestionado, sin backend propio). Los pasos para que el dueño
  cambie el estado desde el panel se documentan en la guía de arranque del plan, no en esta spec.
- **Cumplimiento de la constitución**: R-001 cumple el Principio II (framework de componentes
  moderno + librería de estilos) y R-002 cumple el Principio III (servicio gestionado, sin backend
  propio) y es la base del Principio IV (FR-041). Ningún requisito funcional depende de estas
  tecnologías.

### Key Entities *(include if feature involves data)*

- **Categoría**: agrupación de prendas visible como filtro. Atributos: nombre (camisas, pantalones,
  vestidos, chaquetas, zapatos), orden de aparición. La administra el dueño; los clientes solo la
  leen.
- **Prenda**: producto a la venta. Atributos: nombre, descripción, precio en dólares, foto, categoría
  a la que pertenece, tallas disponibles, si está activa (visible) o no, código único (lo escribe el
  dueño y se muestra en el detalle y en la consulta por WhatsApp), fecha en que se agregó (define el
  orden del catálogo) y estado de disponibilidad, "Disponible" o "Agotado" (CR-001, FR-051; por
  omisión "Disponible"; el cliente la ve "Agotado" también si ninguna talla está disponible).
  "Activa" decide si la prenda se ve; la disponibilidad decide si se puede
  pedir: una prenda inactiva no se ve aunque esté "Disponible", y una prenda "Agotado" se ve pero no
  se puede pedir. La administra el dueño; los clientes solo leen las activas (FR-041).
- **Talla disponible**: talla que puede elegirse para una prenda. Cada prenda define sus propias
  tallas libremente (por ejemplo S, M, L, XL para ropa; números para zapatos). Pertenece a una
  prenda. Se combina con el estado de la prenda: una talla solo se puede elegir si la talla está
  disponible y la prenda no está marcada "Agotado" (FR-051).
- **Línea del carrito**: prenda + talla + cantidad elegidas por el cliente. Vive en el dispositivo
  del cliente; el precio y la disponibilidad (incluido el estado de la prenda, FR-055) se toman
  siempre del catálogo vigente.
- **Cliente**: persona con correo y contraseña que puede iniciar sesión para finalizar compra. Crea
  su propia cuenta con el alta mínima (FR-022); el correo identifica a la cuenta y es único.
- **Datos de entrega**: nombre completo, teléfono, dirección y referencias opcionales; se escriben en
  finalizar compra, viajan en el mensaje de WhatsApp y no se recuerdan entre compras (FR-050).
- **Pedido (mensaje)**: resumen generado al finalizar la compra según PLANTILLA-PEDIDO; se envía como
  texto por WhatsApp y no se guarda en la tienda en esta versión.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un cliente encuentra una prenda concreta mediante búsqueda o filtro y abre su detalle en
  menos de 30 segundos desde que abre la tienda. Se mide cronometrando a 3 personas que no conocen la
  tienda, en un celular; las 3 deben lograrlo.
- **SC-002**: Un cliente con cuenta completa el recorrido desde un carrito armado hasta el mensaje de
  WhatsApp listo para enviar en menos de 2 minutos. Se mide igual que SC-001.
- **SC-003**: El catálogo muestra las primeras prendas en menos de 3 segundos, medido en vista de
  celular con la limitación de red "4G" de las herramientas del navegador y sin caché.
- **SC-004**: En el 100 % de los mensajes de pedido generados, los subtotales y el total coinciden
  exactamente con los del carrito.
- **SC-005**: El 100 % de los mensajes de pedido sigue PLANTILLA-PEDIDO: prendas, tallas, cantidades,
  subtotales, total, datos de entrega, LÍNEA-PAGO y AVISO-ENVÍO.
- **SC-006**: AVISO-PAGO (o LÍNEA-PAGO en el mensaje) es visible en carrito, finalizar compra y
  mensaje de WhatsApp, y no existe ninguna opción de pago con tarjeta (verificable en 3 de 3 lugares).
- **SC-007**: El 0 % de los intentos de finalizar compra sin sesión llegan a generar un mensaje de
  pedido.
- **SC-008**: El dueño puede agregar, editar o desactivar una prenda y el cambio se ve en la tienda
  con solo recargar, sin intervención de un desarrollador.
- **SC-009**: Todas las pantallas se usan sin desplazamiento horizontal en 360 px y en escritorio, y
  todos los criterios de aceptación pasan en ambas vistas.
- **SC-010**: El carrito se conserva en el 100 % de las pruebas de cerrar y volver a abrir la tienda en
  el mismo navegador.
- **SC-011**: El 0 % de los intentos de un cliente (con o sin sesión) de leer prendas inactivas o de
  crear, modificar o borrar datos del catálogo tiene éxito.
- **SC-012** (CR-001): El 0 % de los pedidos por WhatsApp generados por la tienda incluye una prenda
  "Agotado" según el catálogo vigente al momento de enviarlo. Se verifica con las pruebas de US6-5 y
  US6-6: ninguno de los intentos de envío con una prenda "Agotado" abre WhatsApp.
- **SC-013** (CR-001): El 100 % de las prendas del catálogo y del detalle muestra su disponibilidad,
  y un cambio de disponibilidad hecho por el dueño se ve en la tienda con solo recargar la página o
  volver a abrirla, sin otros pasos (FR-056).

## Assumptions

- La versión 1 (HTML, CSS y JavaScript) sirve solo como referencia de funciones; no se reutiliza su
  código. Su contenido de productos forma la carga inicial del catálogo (FR-045).
- El dueño administra prendas y categorías directamente desde el panel del servicio de datos, con su
  propia cuenta de ese panel; no es un cliente de la tienda, por eso no se necesitan roles ni un panel
  de administración en esta versión.
- No hay control de inventario por unidades: una talla está "disponible" o no; el dueño la quita
  cuando se agota.
- El carrito se guarda en el dispositivo y navegador del cliente; no se sincroniza entre dispositivos
  ni se asocia a la cuenta.
- Los pedidos no se guardan en la tienda: el registro del pedido es la conversación de WhatsApp.
  La tienda no puede saber si el cliente pulsó "enviar" en WhatsApp; por eso el carrito se vacía
  solo cuando el cliente confirma que lo envió (FR-028).
- Hay un único número de WhatsApp de la tienda, definido en la configuración de la tienda (FR-031).
- Envíos y costos de entrega se coordinan por WhatsApp; el total del pedido no incluye costo de envío
  y así se avisa al cliente (FR-040).
- Los precios incluyen impuestos; no se calculan impuestos ni descuentos en esta versión.
- Se usan los navegadores actuales de celular y escritorio (últimas dos versiones de Chrome, Safari,
  Firefox y Edge).
- Dependencias: cuenta del servicio de datos y autenticación, las fotos y datos de las prendas de la
  versión 1, y un número de WhatsApp de la tienda.
- **Exclusión — paginación del catálogo**: se supone un catálogo de hasta unas 200 prendas, que se
  muestran todas a la vez. Justificación: a ese tamaño la paginación agrega complejidad sin beneficio
  para el cliente; se revisará si el catálogo crece.
- **Exclusión — tallas por categoría**: no se validan tallas según la categoría; cada prenda define
  las suyas. Justificación: las carga solo el dueño, que conoce sus productos, y la validación no
  aporta valor al cliente en esta versión.
- **CR-001 — Consulta de prendas "Agotado"** (aclarado en la sesión 2026-12-15): el CR permite "no
  iniciar" el flujo de WhatsApp o "advertir antes". En la consulta se advierte antes y se permite
  continuar (FR-058), porque sirve para preguntar por reposiciones; el pedido se bloquea siempre
  (FR-054, FR-055, FR-057), que es donde ocurría el problema.
- **Exclusión — orden de las prendas "Agotado"** (CR-001): siguen el orden de FR-001 (de la más
  reciente a la más antigua), mezcladas con las disponibles. Justificación: el CR no pide
  reordenarlas y la etiqueta ya las distingue.
- **CR-001 — Sin cantidades**: "Agotado" no depende de un número de unidades; lo decide el dueño al
  cambiar el estado de la prenda (R-003).
- **Excepción — catálogo de la versión 1 pendiente (FR-045)**: la lista de productos y las fotos de
  la versión 1 todavía no están disponibles (research.md D-18). Mientras tanto, la carga inicial usa
  prendas provisionales, al menos dos por categoría y marcadas como tales en su descripción, que
  bastan para probar los criterios de aceptación. FR-045 queda cumplido solo en parte: el reemplazo
  por el catálogo real queda pendiente en la tarea T079 y debe conservar la columna de
  disponibilidad de CR-001.
