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

1. En el editor SQL del panel, ejecutar en este orden:
   1. `supabase/migrations/20261214000100_esquema_catalogo.sql`
   2. `supabase/migrations/20261214000200_politicas_rls.sql`
   3. `supabase/seed.sql`
   (Con la CLI de Supabase es equivalente: `supabase db push` y luego el seed.)
2. Authentication → Providers → Email: **desactivar "Confirm email"** (D-08) y fijar la longitud
   mínima de contraseña en 8.
3. Authentication → Rate Limits: revisar que los límites de inicio de sesión y alta estén activos
   (FR-042).
4. Storage: subir las fotos al bucket `prendas` y confirmar que las `foto_url` del seed apuntan a
   ellas.
5. Project Settings → API: copiar la URL del proyecto y la **llave pública** (publishable / anon).
   **Nunca** copiar la llave secreta / `service_role`.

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
| V7 | Casos límite: sin conexión, categoría vacía, foto que no carga, prenda inexistente | Edge Cases |

### Mediciones

- **SC-001 / SC-002**: cronometrar a 3 personas que no conozcan la tienda, en un celular.
- **SC-003**: herramientas del navegador → vista de celular, red "4G", caché desactivada; recargar
  `/` y medir hasta ver las primeras tarjetas con datos (< 3 s).
- **SC-008**: desde el panel, cambiar el precio de una prenda y desactivar otra; recargar la tienda
  y ver ambos cambios.
- **FR-043**: revisar contraste con el inspector de accesibilidad del navegador y que los botones
  midan al menos 44 × 44 px.
- **FR-044**: recorrer catálogo → detalle → carrito → finalizar compra solo con teclado, con foco
  visible en todo momento.

## 5. Seguridad (Principio IV, SC-011)

1. Ejecutar las 4 pruebas de [contracts/base-de-datos.md](./contracts/base-de-datos.md#4-pruebas-de-contrato-manuales-con-la-llave-pública),
   sin sesión y con sesión de cliente. Resultado: solo se leen prendas activas y toda escritura
   falla.
2. En el panel, Database → Tables: las tres tablas muestran RLS activado.
3. Buscar en el repositorio y en el historial que no exista la llave secreta:
   `git log -p | grep -i "service_role\|sb_secret"` no devuelve resultados.

## 6. Publicar

`npm run build` genera `dist/`, que se sube a cualquier hosting estático. Configurar en el hosting:

- Las tres variables `VITE_*` (se leen al construir; cambiar el número de WhatsApp exige volver a
  construir y publicar, FR-031).
- Redirección de todas las rutas a `index.html` (D-03), para que `/prenda/:codigo` y
  `/finalizar-compra` funcionen al abrirlas directamente.

Tras publicar, repetir V1, V4 y V6 contra la dirección pública (el enlace de PLANTILLA-CONSULTA
debe abrir la prenda correcta).
