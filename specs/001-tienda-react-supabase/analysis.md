# Informe de análisis de la especificación

**Resumen:** no encontré ninguna violación crítica de la constitución, y todos los requisitos (FR) y criterios de éxito (SC) tienen al menos una tarea. Lo principal: la Fase 8 sigue pendiente (T075 a T080). Mientras no se haga, la funcionalidad no se puede cerrar, porque la constitución exige varias verificaciones antes del cierre.

Este análisis es de solo lectura: no modifiqué ningún archivo. No existe `.specify/extensions.yml`, así que no había hooks que revisar.

## Hallazgos

| ID | Categoría | Severidad | Ubicación | Resumen | Recomendación |
|----|-----------|-----------|-----------|---------|---------------|
| C1 | Constitución (puerta de cierre) | HIGH | tasks.md:185-190; constitution.md:155-164 | T075 a T080 están sin hacer. Por eso faltan cuatro verificaciones que la constitución exige antes de cerrar: (1) buscar llaves secretas en el historial; (2) revisar los ajustes de Auth en el panel; (3) pasar V1 a V7 en celular y escritorio (Principio VII); (4) medir SC-001, SC-002, SC-003 y SC-008. Hoy no es una violación, pero impide cerrar la funcionalidad. | Ejecutar `/speckit-implement` para la Fase 8 antes de dar la funcionalidad por cerrada. |
| D1 | Duplicación | MEDIUM | tasks.md:188 (T078) y tasks.md:347 (T099) | T078 vuelve a pedir las pruebas de contracts §4 con y sin sesión, que T099 ya hizo (las 5, 15/15 en cada caso). | Que T078 remita a los resultados de T099 y se quede solo con: RLS visible en el panel, ajustes de Auth y búsqueda de llaves secretas. |
| I1 | Inconsistencia | MEDIUM | tasks.md:188 | T078 habla de "las 4 pruebas"; desde CR-001, contracts §4 y quickstart §5 tienen 5. | Cambiar "4" por "5", o aplicar la recomendación de D1. |
| I2 | Inconsistencia | MEDIUM | plan.md:339-340 | En "Riesgos de CR-001" sigue diciendo que falta ejecutar `/speckit-tasks` y que T072 y T073 se amplían con FR-058. Las tareas ya existen y FR-058 quedó en T096 y T097. | Actualizar ese punto del plan. |
| I3 | Inconsistencia plan ↔ tareas | MEDIUM | plan.md:143; tasks.md:337 (T095); src/pages/FinalizarCompraPage.jsx:14-15 | El plan dice que las páginas no acceden directamente a los datos, pero T095 hace que `FinalizarCompraPage` importe `verificarDisponibilidad` y `prepararVentana` directo desde `services/`. El Principio II sí se cumple, porque la lógica vive en el servicio, pero contradice la regla del plan. | Mover la comprobación a un hook (por ejemplo `useEnvioPedido`) o relajar en el plan la regla de las páginas. |
| U1 | Subespecificación | MEDIUM | plan.md:92-181 | El árbol de carpetas del plan no incluye tres archivos que ya existen: `components/checkout/FormaDePago.jsx` (T068), `components/prenda/EtiquetaDisponibilidad.jsx` y `DialogoConsultaAgotado.jsx`, y `hooks/useTituloPagina.js`. Este último no tiene ninguna tarea. | Agregarlos al árbol del plan (Principio VI). |
| E1 | Cobertura | MEDIUM | spec.md:407-408; FR-050 | El caso límite "sesión vencida en finalizar compra" no tiene una tarea explícita ni una comprobación en quickstart. | Agregar la comprobación a V3/V4 o a T080. |
| E2 | Cobertura | MEDIUM | FR-045; tasks.md:189 (T079) | FR-045 exige el catálogo de la versión 1, pero el seed sigue con prendas provisionales: T079 está bloqueada porque faltan los datos de la versión 1 (D-18). | Conseguir esos datos o dejar escrita la excepción antes del cierre. |
| I4 | Inconsistencia | LOW | spec.md:753-754 vs data-model.md:55 | La spec dice que el dueño "quita" la talla agotada; el modelo de datos dice que la pone en `disponible = false`. | Ajustar la frase de la spec. |
| I5 | Terminología | LOW | tasks.md:85, 90, 109 (T028, T033, T041) | Estas tareas completadas siguen diciendo "Agotada"; T092, T093 y T098 ya lo cambiaron por "Agotado". | Opcional: anotar que se reemplazó según la aclaración del 2026-12-15. |
| I6 | Inconsistencia | LOW | plan.md:47 | El plan dice "más un diálogo", pero ahora son dos: pedido pendiente y consulta de prenda agotada. | Corregir el alcance. |
| I7 | Estado | LOW | spec.md:7 | La spec sigue con `Status: Draft`, aunque ya está implementada y aclarada. | Actualizar el estado al cerrar la funcionalidad. |

## Cobertura de requisitos

| Grupo | ¿Tiene tareas? | Tareas | Notas |
|-------|----------------|--------|-------|
| FR-001 a FR-008, FR-041, FR-045 (catálogo) | Sí | T006-T008, T024-T035, T079 | FR-045 a medias (E2) |
| FR-009 a FR-016 (carrito) | Sí | T036-T046 | — |
| FR-017 a FR-023, FR-042, FR-046 a FR-049 (sesión) | Sí | T047-T059 | FR-023 se cumple por diseño: no se guardan pedidos |
| FR-024 a FR-031, FR-050 (compra y WhatsApp) | Sí | T050, T060-T074 | Falta la sesión vencida (E1) |
| FR-032 a FR-035, FR-040 (pago) | Sí | T044, T068-T070 | — |
| FR-036 a FR-039, FR-043, FR-044 (generales) | Sí | T015, T027, T075, T076, T080, T098 | T075, T076 y T080 pendientes |
| FR-051 a FR-059 (CR-001) | Sí | T081-T100 | Todas completadas |
| SC-004, SC-005, SC-006, SC-007, SC-010 | Sí | T051, T068-T070, T059, T038 | — |
| SC-001, SC-002, SC-003, SC-008, SC-009 | Sí | T080 (y T100 para SC-009) | T080 pendiente |
| SC-011 | Sí | T078, T099 | T099 completada con y sin sesión |
| SC-012, SC-013 | Sí | T100 | Completadas |

## Cobertura de los campos del modelo de datos

| Campo | Ubicación en data-model.md | Tareas | Notas |
|-------|----------------------------|--------|-------|
| `categorias.*` (4 campos) | §1, líneas 24-29 | T006, T008 | Citados y consistentes |
| `prendas.id` a `prendas.creada_en` (9 campos) | §1, líneas 35-43 | T006, T008, T024, T079 | `codigo` `CAT-NNN` consistente con el formato del modelo |
| `prendas.disponible` | §1, línea 44 | T081, T083, T084, T087 | Consistente |
| `tallas_prenda.*` (5 campos) | §1, líneas 52-56 | T006, T008, T033, T084 | Consistente |
| `Línea del carrito.*` (5 campos) | §2, líneas 112-116 | T036, T038 | Topes 1-10 y 20 consistentes |
| `Pedido pendiente.abiertoEn` | §2, línea 128 | T062 | Consistente |
| `Datos de entrega.*` (4 campos) | §2, líneas 144-147 | T047, T061 | Teléfono 7-15 dígitos consistente |

Ningún campo queda sin cubrir, no hay citas sin resolver y ninguna tarea contradice las restricciones del modelo.

## Constitución

No hay conflictos. Principio IV: RLS está activado en las 3 tablas, solo hay políticas de lectura y la escritura está revocada; T099 lo verificó con y sin sesión. Lo pendiente es la puerta de cierre (C1).

**Tareas sin requisito asociado:** ninguna. Hay un archivo sin tarea: `hooks/useTituloPagina.js` (U1).

## Métricas

- Requisitos: 72 (59 FR y 13 SC).
- Tareas: 100, de las cuales 94 están completadas y 6 pendientes (T075 a T080).
- Cobertura (requisitos con al menos 1 tarea): 100 %.
- Ambigüedades: 0. Duplicaciones: 1. Problemas críticos: 0.

## Próximos pasos

- No hay problemas críticos. Para cerrar la funcionalidad hay que completar la Fase 8 con `/speckit-implement` (C1).
- Antes de hacerlo conviene editar T078 en tasks.md para quitar lo que ya hizo T099 (D1 e I1).
- Actualizar en plan.md la sección "Riesgos de CR-001" y el árbol de carpetas (I2, U1, I6), y decidir qué hacer con I3.
- Según la constitución, este informe se registra con un commit `analyze: análisis de consistencia`; no lo hice porque el análisis es de solo lectura.
