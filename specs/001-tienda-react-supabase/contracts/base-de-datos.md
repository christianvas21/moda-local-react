# Contrato: Base de datos (lectura del catálogo y seguridad por filas)

**Feature**: [spec.md](../spec.md) | **Modelo**: [data-model.md](../data-model.md)

Define qué puede hacer la tienda con la base de datos. Cualquier cambio a este contrato exige
actualizar las migraciones de `supabase/migrations/` y volver a ejecutar las pruebas de seguridad de
[quickstart.md](../quickstart.md).

## 1. Matriz de permisos (roles `anon` y `authenticated`)

| Tabla | SELECT | INSERT | UPDATE | DELETE |
|-------|--------|--------|--------|--------|
| `categorias` | ✅ todas | ❌ | ❌ | ❌ |
| `prendas` | ✅ solo `activa = true` (todas sus columnas, incluida `disponible`) | ❌ | ❌ (también `disponible`) | ❌ |
| `tallas_prenda` | ✅ solo si la prenda está activa | ❌ | ❌ | ❌ |
| `storage.objects` (bucket `prendas`) | ✅ lectura pública | ❌ | ❌ | ❌ |

❌ = sin política (RLS lo deniega) **y** privilegio revocado. El dueño administra desde el panel de
Supabase, fuera de esta matriz.

## 2. Políticas esperadas

La migración `supabase/migrations/20261214000200_politicas_rls.sql` MUST producir exactamente este
comportamiento:

```sql
alter table public.categorias    enable row level security;
alter table public.prendas       enable row level security;
alter table public.tallas_prenda enable row level security;

revoke insert, update, delete, truncate on public.categorias, public.prendas, public.tallas_prenda
  from anon, authenticated;

create policy "Lectura publica de categorias" on public.categorias
  for select to anon, authenticated using (true);

create policy "Lectura publica de prendas activas" on public.prendas
  for select to anon, authenticated using (activa = true);

create policy "Lectura publica de tallas de prendas activas" on public.tallas_prenda
  for select to anon, authenticated
  using (exists (select 1 from public.prendas p where p.id = prenda_id and p.activa = true));
```

Bucket de fotos: `prendas`, `public = true`, sin políticas de escritura en `storage.objects` para
`anon` ni `authenticated`.

### CR-001: migración `supabase/migrations/20261215000100_disponibilidad_prendas.sql`

Migración nueva; las de 2026-12-14 no se editan (D-19). MUST producir:

```sql
alter table public.prendas
  add column if not exists disponible boolean not null default true;

comment on column public.prendas.disponible is
  'false = el dueño la marcó "Agotado". El cliente la ve "Agotado" también si ninguna talla está disponible.';
comment on table public.tallas_prenda is
  'Tallas de cada prenda. Una prenda sin tallas disponibles se muestra como "Agotado".';

-- Defensa en profundidad (idempotente): los roles de la tienda siguen sin poder escribir.
revoke insert, update, delete, truncate on public.prendas from anon, authenticated;
```

Las políticas de §2 **no cambian**: "Lectura publica de prendas activas" cubre la columna nueva y no
filtra por `disponible`, porque las prendas "Agotado" MUST verse (FR-052) (D-20).

## 3. Consultas que usa la tienda

Todas pasan por `src/services/catalogoService.js` con la librería oficial. Ninguna otra parte del
código consulta la base.

| Función | Consulta | Uso |
|---------|----------|-----|
| `obtenerCategorias()` | `categorias` → `id, nombre, slug, orden`, orden por `orden` | Filtro (FR-002, FR-003) |
| `obtenerCatalogo()` | `prendas` → `id, codigo, nombre, precio, foto_url, categoria_id, creada_en, disponible, tallas_prenda(talla, disponible, orden)`, orden por `creada_en desc` | Catálogo, búsqueda y carrito (FR-001, FR-004, FR-014, FR-052) |
| `obtenerPrendaPorCodigo(codigo)` | `prendas` → todas las columnas visibles (incluida `disponible`) + `tallas_prenda(...)` donde `codigo = :codigo`, `maybeSingle()` | Detalle (FR-006, FR-053, FR-054); `null` → "Esta prenda no está disponible" |
| `verificarDisponibilidad(prendaIds)` (CR-001) | mismas columnas que `obtenerCatalogo()` con `.in('id', prendaIds)`; tiempo máximo 8 s | Comprobación al pulsar "Enviar pedido por WhatsApp" (FR-057, D-22). Una prenda que no vuelve (inactiva o borrada) cuenta como no disponible |

Las consultas **no** filtran por `activa`: lo hace la política. Así, una prenda inactiva devuelve
`null` igual que una inexistente (US1-9).

Errores de red o del servicio → el servicio lanza un error con mensaje en español que la pantalla
muestra en su estado de error con "Reintentar" (Edge Cases, FR-038).

## 4. Pruebas de contrato (manuales, con la llave pública)

Se ejecutan con la llave pública desde la consola del navegador o desde la guía de
[quickstart.md](../quickstart.md), sección "Seguridad":

1. Leer `prendas` devuelve solo filas activas.
2. Pedir una prenda inactiva por su código devuelve `null`.
3. `insert`, `update` y `delete` sobre las tres tablas, sin sesión y con sesión de cliente, fallan o
   no afectan ninguna fila.
4. Subir un archivo al bucket `prendas` con la llave pública falla.
5. (CR-001) `update prendas set disponible = false` sobre una prenda activa, sin sesión y con
   sesión de cliente, falla o no afecta ninguna fila; y leer `prendas` devuelve también las
   prendas con `disponible = false` (no las oculta).

Cumplir las cinco = SC-011 y Principio IV.
