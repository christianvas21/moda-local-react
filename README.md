# Moda Local

Tienda en línea de ropa Moda Local (versión 2). El cliente:

- ve un catálogo por categorías (camisas, pantalones, vestidos, chaquetas y zapatos);
- busca prendas por nombre y filtra por categoría;
- ve si cada prenda está "Disponible" o "Agotado";
- arma un carrito que se conserva en su navegador;
- envía el pedido a la tienda por WhatsApp, con un mensaje ya escrito.

El pago es solo en efectivo contra entrega, y el costo de envío se coordina por WhatsApp.

Para finalizar la compra hay que iniciar sesión o crear una cuenta con correo y contraseña. El
catálogo y el carrito se usan sin cuenta.

## Tecnología

- React 19, Vite, React Router 7 y Tailwind CSS 4.
- Supabase: base de datos, autenticación y fotos. La tienda lo usa con la librería oficial
  `@supabase/supabase-js`, sin un backend propio.
- La seguridad descansa en RLS: los clientes solo leen el catálogo activo y nadie puede escribir
  desde la tienda. El dueño administra el catálogo desde el panel de Supabase.

Las decisiones y su justificación están en [plan.md](specs/001-tienda-react-supabase/plan.md) y
[research.md](specs/001-tienda-react-supabase/research.md).

## Requisitos

- Node.js 20.19 o superior (o 22.12 o superior) y npm.
- Un proyecto de Supabase con las migraciones y el seed de `supabase/` ya ejecutados.
- Un número de WhatsApp de la tienda en formato internacional.

## Puesta en marcha

```bash
cp .env.example .env   # completar las tres variables (ver abajo)
npm install
npm run dev            # http://localhost:5173
```

Otros comandos:

| Comando | Qué hace |
|---------|----------|
| `npm test` | Pruebas unitarias (Vitest) de las funciones de `src/utils/` |
| `npm run build` | Genera `dist/`, un sitio estático listo para publicar |
| `npm run preview` | Sirve `dist/` en local para revisarlo |

La guía completa está en
[quickstart.md](specs/001-tienda-react-supabase/quickstart.md). Explica cómo preparar Supabase, la
validación de punta a punta en celular y escritorio, las pruebas de seguridad, cómo publicar y los
resultados de las pruebas.

## Variables de entorno

Se definen en `.env`, que no se sube al repositorio. La plantilla sin valores reales es
[.env.example](.env.example).

| Variable | Contenido |
|----------|-----------|
| `VITE_SUPABASE_URL` | URL del proyecto de Supabase (Project Settings → API) |
| `VITE_SUPABASE_LLAVE_PUBLICA` | Llave **pública** del proyecto (publishable o anon) |
| `VITE_WHATSAPP_TIENDA` | Número de WhatsApp de la tienda, con código de país (por ejemplo `+593 99 123 4567`) |

Vite incluye estas variables en el código del navegador, así que son públicas. **Nunca** uses la
llave secreta ni la `service_role` de Supabase. Cambiar una variable exige volver a construir y
publicar la tienda.

## Estructura de carpetas

```text
src/
├── components/   # Piezas visuales que reciben datos por props, agrupadas por dominio
│   ├── layout/   #   encabezado, indicador del carrito, acceso de sesión
│   ├── ui/       #   botones, campos, avisos y diálogos genéricos
│   ├── catalogo/ #   grilla, tarjeta, filtro y buscador
│   ├── prenda/   #   foto, talla, cantidad, disponibilidad y consulta por WhatsApp
│   ├── carrito/  #   línea del carrito y resumen del pedido
│   ├── checkout/ #   datos de entrega, forma de pago y "¿Enviaste tu pedido?"
│   └── auth/     #   ruta protegida
├── pages/        # Una pantalla por ruta
├── services/     # Único contacto con el exterior: Supabase, WhatsApp, almacenamiento local
├── hooks/        # Estado compartido: catálogo, carrito, sesión, pedido pendiente
└── utils/        # Funciones puras: precios, carrito, disponibilidad, mensajes, validaciones
tests/unit/       # Pruebas de src/utils/
supabase/         # Migraciones (esquema, RLS, disponibilidad) y datos iniciales
specs/            # Especificación, plan, tareas, contratos y guía de validación
```

El detalle de cada carpeta y de cada archivo está en la sección "Project Structure" de
[plan.md](specs/001-tienda-react-supabase/plan.md).

## Cómo cambia el dueño el catálogo

Desde el panel de Supabase, en Table Editor:

- **Prendas** (`prendas`): precio, nombre, descripción, foto y estas dos columnas:
  - `activa`: decide si la prenda se ve en la tienda;
  - `disponible`: con `false` la prenda se muestra como "Agotado".
- **Tallas** (`tallas_prenda`): la columna `disponible` agota una sola talla.

El cliente ve los cambios al recargar la tienda. Los pasos están en
[quickstart.md](specs/001-tienda-react-supabase/quickstart.md), §2.1.
