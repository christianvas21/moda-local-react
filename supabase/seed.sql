-- =============================================================================
-- Moda Local · Datos iniciales del catálogo (FR-045)
-- Fuente: specs/001-tienda-react-supabase/data-model.md §1 y research.md D-18
--
-- ⚠️ PROVISIONAL: el catálogo real de la versión 1 todavía no está en el repositorio.
-- Estas prendas sirven para probar los criterios de aceptación y se reemplazan en T079.
-- Casos de prueba incluidos a propósito:
--   · CAM-003  inactiva (no debe verse ni abrirse: US1-9)
--   · ZAP-002  "Agotado" por tallas (todas sus tallas con disponible = false; US6-10)
--   · CHA-001  "Agotado" marcada por el dueño (prendas.disponible = false) con todas sus tallas
--              disponibles (CR-001: US6-4, US6-7). Requiere la migración 20261215000100.
--   · CAM-002  "Disponible" con una talla agotada (L) y otra disponible (US6-10)
--   · PAN-002  foto que no carga (URL inválida a propósito)
--   · todas las demás sin foto (imagen de reemplazo) hasta subir las fotos reales
--   · CHA-002  nombre con acento ("café") para probar la búsqueda
--   · VES-002  precio de cuatro cifras para probar el formato $1,250.00
-- creada_en usa fechas escalonadas para que el orden del catálogo sea predecible.
-- El archivo se puede volver a ejecutar: no duplica filas.
-- =============================================================================

-- Categorías (FR-002)
insert into public.categorias (nombre, slug, orden) values
  ('Camisas',    'camisas',    1),
  ('Pantalones', 'pantalones', 2),
  ('Vestidos',   'vestidos',   3),
  ('Chaquetas',  'chaquetas',  4),
  ('Zapatos',    'zapatos',    5)
on conflict (slug) do nothing;

-- Prendas
insert into public.prendas (codigo, nombre, descripcion, precio, foto_url, categoria_id, activa, disponible, creada_en)
select v.codigo, v.nombre, v.descripcion, v.precio, v.foto_url, c.id, v.activa, v.disponible,
       now() - make_interval(days => v.dias_atras)
from (values
  ('CAM-001', 'Camisa de lino blanca',
   '(Provisional) Camisa de lino ligero, corte recto y botones de nácar. Fresca para el día.',
   35.00, null, 'camisas', true, 12, true),
  ('CAM-002', 'Camisa a cuadros de franela',
   '(Provisional) Franela suave de algodón con cuadros en tonos tierra.',
   42.50, null, 'camisas', true, 9, true),
  ('CAM-003', 'Camisa de temporada pasada',
   '(Provisional) Prenda inactiva para probar que no se muestra a los clientes.',
   30.00, null, 'camisas', false, 20, true),
  ('PAN-001', 'Pantalón chino beige',
   '(Provisional) Pantalón chino de algodón elástico, tiro medio.',
   48.00, null, 'pantalones', true, 11, true),
  ('PAN-002', 'Jean recto azul oscuro',
   '(Provisional) Jean de mezclilla resistente, corte recto clásico.',
   55.00, 'https://example.invalid/foto-rota.jpg', 'pantalones', true, 7, true),
  ('VES-001', 'Vestido floral midi',
   '(Provisional) Vestido midi con estampado floral y cintura ajustable.',
   65.00, null, 'vestidos', true, 10, true),
  ('VES-002', 'Vestido de gala bordado',
   '(Provisional) Vestido largo con bordado a mano, para ocasiones especiales.',
   1250.00, null, 'vestidos', true, 3, true),
  ('CHA-001', 'Chaqueta de mezclilla',
   '(Provisional) Chaqueta de mezclilla clásica con bolsillos al pecho.',
   72.00, null, 'chaquetas', true, 8, false),
  ('CHA-002', 'Chaqueta color café',
   '(Provisional) Chaqueta impermeable liviana con capucha desmontable.',
   89.90, null, 'chaquetas', true, 2, true),
  ('ZAP-001', 'Botines de cuero negro',
   '(Provisional) Botines de cuero genuino con suela antideslizante.',
   95.00, null, 'zapatos', true, 5, true),
  ('ZAP-002', 'Zapatillas blancas urbanas',
   '(Provisional) Zapatillas de lona blanca. Todas las tallas agotadas para probar "Agotado".',
   60.00, null, 'zapatos', true, 1, true)
) as v (codigo, nombre, descripcion, precio, foto_url, slug_categoria, activa, dias_atras, disponible)
join public.categorias c on c.slug = v.slug_categoria
on conflict (codigo) do nothing;

-- Tallas (orden = posición en el selector)
insert into public.tallas_prenda (prenda_id, talla, disponible, orden)
select p.id, t.talla, t.disponible, t.orden
from (values
  ('CAM-001', 'S',  true, 1), ('CAM-001', 'M',  true,  2), ('CAM-001', 'L',  true,  3), ('CAM-001', 'XL', true,  4),
  ('CAM-002', 'M',  true, 1), ('CAM-002', 'L',  false, 2),
  ('CAM-003', 'M',  true, 1),
  ('PAN-001', '30', true, 1), ('PAN-001', '32', true,  2), ('PAN-001', '34', true,  3), ('PAN-001', '36', true,  4),
  ('PAN-002', '28', true, 1), ('PAN-002', '30', true,  2), ('PAN-002', '32', true,  3),
  ('VES-001', 'S',  true, 1), ('VES-001', 'M',  true,  2), ('VES-001', 'L',  true,  3),
  ('VES-002', 'S',  true, 1), ('VES-002', 'M',  true,  2),
  ('CHA-001', 'S',  true, 1), ('CHA-001', 'M',  true,  2), ('CHA-001', 'L',  true,  3), ('CHA-001', 'XL', true,  4),
  ('CHA-002', 'M',  true, 1), ('CHA-002', 'L',  true,  2),
  ('ZAP-001', '37', true, 1), ('ZAP-001', '38', true,  2), ('ZAP-001', '39', true,  3), ('ZAP-001', '40', true,  4),
  ('ZAP-002', '38', false, 1), ('ZAP-002', '39', false, 2), ('ZAP-002', '40', false, 3)
) as t (codigo, talla, disponible, orden)
join public.prendas p on p.codigo = t.codigo
on conflict (prenda_id, talla) do nothing;
