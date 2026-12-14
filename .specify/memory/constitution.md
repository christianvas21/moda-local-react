<!--
Sync Impact Report
- Version change: 1.0.0 → 1.1.0 (MINOR: flujo obligatorio ampliado con pasos nuevos y formato
  de commits redefinido; no se elimina ningún principio)
- Principios modificados:
  VIII. Trazabilidad por Commits (sin cambio de título): nuevo formato de mensaje
  "artefacto: descripción" para artefactos y "T001: descripción" para tareas.
- Secciones modificadas:
  Flujo de Desarrollo y Puertas de Calidad: flujo obligatorio completo; la aclaración pasa a ser
  obligatoria; se agregan el checklist de calidad de la spec (antes del plan) y el análisis de
  consistencia (después de la implementación).
- Secciones añadidas: ninguna
- Secciones eliminadas: ninguna
- Plantillas: no se modifican; las plantillas y comandos leen esta constitución al ejecutarse.
- TODOs diferidos: ninguno
-->

# Constitución de Moda Local

## Core Principles

### I. Primero el Celular

La tienda se diseña primero para pantallas de celular y después se adapta a pantallas grandes.

- Los estilos base MUST escribirse para pantallas angostas (desde 360 px de ancho); los ajustes para
  tableta y escritorio se agregan con puntos de quiebre de ancho mínimo (`min-width`).
- Toda pantalla MUST poder usarse en 360 px sin desplazamiento horizontal ni contenido cortado.
- Los elementos táctiles (botones, enlaces, controles) MUST tener un área de al menos 44 × 44 px.

**Justificación**: la mayoría de los clientes compra desde el celular; diseñar primero para ese
contexto evita interfaces de escritorio forzadas en pantallas pequeñas.

### II. Frontend con Framework Moderno y Componentes Pequeños

La aplicación se construye con un framework de componentes moderno y una librería de estilos.

- Cada componente MUST tener una sola responsabilidad; si hace dos cosas, se divide.
- Los componentes MUST ser reutilizables: reciben datos por propiedades y no dependen de una
  página concreta, salvo los componentes de página.
- La lógica de acceso a datos MUST vivir fuera de los componentes visuales (por ejemplo, en hooks
  o módulos de servicio).
- Los estilos MUST aplicarse con la librería de estilos elegida; no se mezclan varios sistemas de
  estilos sin justificarlo.

**Justificación**: los componentes pequeños son más fáciles de probar, reutilizar y entender.

### III. Sin Backend Propio

Los datos y la autenticación se manejan con un servicio gestionado (backend como servicio),
consumido directamente desde el frontend con su librería oficial.

- MUST NOT construirse ni desplegarse una API ni un servidor propio.
- Todo acceso a datos y autenticación MUST hacerse con la librería cliente oficial del servicio.
- Las reglas de negocio que deban protegerse MUST expresarse en el propio servicio (políticas de
  seguridad, restricciones de la base de datos), no solo en el frontend.

**Justificación**: reduce el código a mantener y la infraestructura a operar, y delega la
seguridad y la escalabilidad a un servicio probado.

### IV. Seguridad por Defecto (NO NEGOCIABLE)

- Toda tabla de la base de datos MUST tener la seguridad por filas (RLS) activada.
- Cada tabla MUST tener políticas explícitas para cada operación permitida (lectura, inserción,
  actualización, borrado); lo que no tenga una política queda denegado.
- Las llaves secretas (por ejemplo, la llave de servicio o de administrador) MUST NOT aparecer nunca en
  el código, en el frontend ni en el repositorio.
- La configuración MUST manejarse con variables de entorno; los archivos `.env` reales MUST estar
  en `.gitignore`, y el repositorio MUST incluir un `.env.example` sin valores reales.
- En el frontend solo se permiten las llaves públicas que el servicio declara aptas para el
  navegador.

**Justificación**: sin backend propio, el frontend es público; la base de datos y sus políticas
son la única barrera real entre los usuarios y los datos.

### V. Interfaz en Español

- Todo texto visible para el usuario (etiquetas, botones, mensajes de error, correos, títulos)
  MUST estar en español.
- Los precios MUST mostrarse en dólares estadounidenses con formato consistente (por ejemplo,
  `$1,250.00`), usando una única función de formato compartida.
- Los mensajes de error MUST ser comprensibles para el cliente final, sin términos técnicos.

**Justificación**: el público de la tienda habla español y compra en dólares.

### VI. Código Entendible

- Variables, funciones, componentes y archivos MUST tener nombres descriptivos que digan qué son
  o qué hacen.
- Se MUST escribir comentarios breves solo donde la intención no sea obvia; no se comenta lo
  evidente.
- La estructura de carpetas MUST ser predecible y documentarse en el plan (por ejemplo,
  `components/`, `pages/`, `services/`, `hooks/`, `utils/`), y cada archivo nuevo MUST ir en la
  carpeta que le corresponde.

**Justificación**: el proyecto debe poder leerlo y mantenerlo cualquier persona del equipo.

### VII. Verificable en el Navegador

- Cada requisito MUST tener criterios de aceptación escritos de forma que se puedan probar
  manualmente en el navegador (pasos concretos y resultado esperado).
- Una funcionalidad NO está terminada hasta que todos sus criterios de aceptación pasan en el
  navegador, en vista de celular y en vista de escritorio.

**Justificación**: los criterios verificables evitan ambigüedad sobre qué significa "terminado".

### VIII. Trazabilidad por Commits

- Cada artefacto de Spec Kit (constitución, especificación, plan, tareas, checklist, etc.) MUST
  registrarse en su propio commit.
- Cada tarea de implementación MUST registrarse en su propio commit.
- El mensaje de cada commit MUST seguir uno de estos dos formatos:
  - Artefactos: `artefacto: descripción`, donde `artefacto` es el nombre del artefacto en
    minúsculas (por ejemplo, `constitution: principios técnicos iniciales`,
    `spec: requisitos funcionales`, `clarify: respuestas de aclaración`,
    `checklist: calidad de la spec`, `plan: diseño técnico`, `tasks: lista de tareas`,
    `analyze: análisis de consistencia`).
  - Tareas de implementación: `T001: descripción`, usando el identificador exacto de la tarea en
    `tasks.md` (por ejemplo, `T012: tarjeta de producto`).
- Un commit MUST NOT mezclar cambios de más de un artefacto o de más de una tarea.

**Justificación**: permite saber qué cambio corresponde a qué decisión o tarea, y revertirlo de
forma aislada si hace falta.

### IX. Diseño Moderno y Elegante

- La interfaz MUST verse moderna y elegante: buena jerarquía tipográfica, espacios en blanco
  generosos, imágenes de producto protagonistas y una paleta de colores sobria y limitada.
- Colores, tipografías, espaciados y radios MUST definirse una sola vez como tokens o tema de la
  librería de estilos y reutilizarse en toda la aplicación.
- Los estados de carga, vacío y error MUST tener un diseño cuidado, no texto suelto.
- El contraste de texto MUST cumplir como mínimo WCAG AA.

**Justificación**: en una tienda de moda, la presentación forma parte del producto y genera
confianza para comprar.

## Restricciones Técnicas

- Stack: framework de componentes moderno + librería de estilos + servicio gestionado de datos y
  autenticación. La elección concreta se documenta y justifica en `plan.md`.
- Moneda única: dólares estadounidenses (USD).
- Idioma único de la interfaz: español.
- No se agregan servidores, funciones propias ni APIs intermedias sin enmendar esta constitución.

## Flujo de Desarrollo y Puertas de Calidad

- Flujo obligatorio, en este orden y sin saltar pasos:
  constitución → especificación → aclaración → checklist de calidad de la spec → plan → tareas →
  implementación → análisis de consistencia. Cada paso se registra con su propio commit
  (Principio VIII).
- La aclaración es obligatoria para toda especificación: MUST ejecutarse aunque la spec parezca
  completa, y sus respuestas MUST quedar incorporadas en la spec antes de continuar.
- El checklist de calidad de la spec MUST completarse antes de iniciar el plan; los puntos que no
  pasen se corrigen en la spec (o se justifican por escrito) antes de planificar.
- El análisis de consistencia entre spec, plan y tareas MUST ejecutarse al terminar la
  implementación; las inconsistencias críticas MUST resolverse antes de dar la funcionalidad por
  cerrada.
- Antes de aprobar un plan MUST verificarse que cumple los nueve principios; cualquier excepción se
  documenta en la sección de complejidad del plan con su justificación.
- Antes de cerrar una funcionalidad MUST verificarse que:
  - sus criterios de aceptación pasan en el navegador en vista de celular y de escritorio;
  - toda tabla nueva o modificada tiene RLS activado y políticas explícitas;
  - no hay llaves secretas en el código ni en el historial del repositorio;
  - todo texto visible está en español y los precios en dólares.

## Governance

- Esta constitución prevalece sobre cualquier otra práctica o preferencia del proyecto.
- Las enmiendas MUST documentarse en este archivo, con su propio commit y su motivo.
- Versionado semántico de la constitución:
  - MAJOR: se elimina o redefine un principio de forma incompatible.
  - MINOR: se agrega un principio o sección, o se amplía la guía de forma importante.
  - PATCH: aclaraciones, redacción o correcciones sin cambio de significado.
- Toda revisión de especificaciones, planes y código MUST comprobar el cumplimiento de esta
  constitución.

**Version**: 1.1.0 | **Ratified**: 2026-12-11 | **Last Amended**: 2026-12-14
