-- =============================================================================
-- Moda Local · Seguridad por filas (RLS) y bucket de fotos
-- Fuente: specs/001-tienda-react-supabase/contracts/base-de-datos.md §1 y §2
-- Principio IV (NO NEGOCIABLE): RLS en toda tabla; lo que no tiene política queda denegado.
--
-- Resultado para los roles anon (sin sesión) y authenticated (cliente con sesión):
--   categorias     SELECT todas                       · sin INSERT/UPDATE/DELETE
--   prendas        SELECT solo activa = true          · sin INSERT/UPDATE/DELETE
--   tallas_prenda  SELECT solo si la prenda está activa · sin INSERT/UPDATE/DELETE
--   storage bucket "prendas": lectura pública, sin escritura
-- El dueño administra desde el panel de Supabase, fuera de estas políticas.
-- =============================================================================

-- 1. Activar RLS en las tres tablas
alter table public.categorias    enable row level security;
alter table public.prendas       enable row level security;
alter table public.tallas_prenda enable row level security;

-- 2. Defensa en profundidad: quitar privilegios de escritura a los roles de la tienda
revoke insert, update, delete, truncate
  on public.categorias, public.prendas, public.tallas_prenda
  from anon, authenticated;

-- 3. Políticas de solo lectura (se eliminan primero para poder volver a ejecutar el archivo)
drop policy if exists "Lectura publica de categorias" on public.categorias;
create policy "Lectura publica de categorias" on public.categorias
  for select to anon, authenticated
  using (true);

drop policy if exists "Lectura publica de prendas activas" on public.prendas;
create policy "Lectura publica de prendas activas" on public.prendas
  for select to anon, authenticated
  using (activa = true);

drop policy if exists "Lectura publica de tallas de prendas activas" on public.tallas_prenda;
create policy "Lectura publica de tallas de prendas activas" on public.tallas_prenda
  for select to anon, authenticated
  using (exists (
    select 1 from public.prendas p
    where p.id = prenda_id and p.activa = true
  ));

-- 4. Bucket público de fotos: lectura por URL pública; NO se crean políticas de escritura
--    en storage.objects, así que anon y authenticated no pueden subir, cambiar ni borrar fotos.
--    Límite de 5 MB y solo imágenes, para lo que suba el dueño desde el panel.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('prendas', 'prendas', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
