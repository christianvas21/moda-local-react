-- =============================================================================
-- Moda Local · CR-001: disponibilidad "Disponible" / "Agotado" de cada prenda
-- Fuente: specs/001-tienda-react-supabase/contracts/base-de-datos.md §2 "CR-001"
--         data-model.md §1 (prendas.disponible) y research.md D-19, D-20
--
-- Migración NUEVA: las migraciones de 2026-12-14 ya se ejecutaron en Supabase y no se editan.
-- Se puede volver a ejecutar sin error.
--
-- Regla que ve el cliente (FR-051, la calcula la tienda en src/utils/disponibilidad.js):
--   la prenda es "Agotado" si disponible = false o si ninguna de sus tallas está disponible.
-- Seguridad (Principio IV): no se crean ni cambian políticas. La política de lectura de prendas
-- activas cubre la columna nueva y NO filtra por ella, porque las prendas "Agotado" deben verse
-- (FR-052). Los clientes siguen sin poder escribir; solo el dueño la cambia desde el panel (R-003).
-- =============================================================================

-- 1. Columna nueva: todas las prendas existentes y las nuevas quedan "Disponible" (FR-051)
alter table public.prendas
  add column if not exists disponible boolean not null default true;

-- 2. Comentarios para el dueño en el panel
comment on column public.prendas.disponible is
  'false = el dueño la marcó "Agotado". El cliente la ve "Agotado" también si ninguna talla está disponible.';

comment on table public.tallas_prenda is
  'Tallas de cada prenda. Una prenda sin tallas disponibles se muestra como "Agotado".';

-- 3. Defensa en profundidad (idempotente): los roles de la tienda siguen sin poder escribir,
--    tampoco la columna nueva (FR-041, D-20).
revoke insert, update, delete, truncate on public.prendas from anon, authenticated;
