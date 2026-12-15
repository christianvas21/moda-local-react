-- =============================================================================
-- Moda Local · Esquema del catálogo
-- Fuente: specs/001-tienda-react-supabase/data-model.md §1
-- Tablas: categorias 1──* prendas 1──* tallas_prenda
-- La seguridad (RLS y políticas) está en 20261214000200_politicas_rls.sql.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- categorias: agrupación de prendas visible como filtro (FR-002)
-- -----------------------------------------------------------------------------
create table public.categorias (
  id     smallint generated always as identity primary key,
  nombre text     not null unique
         check (char_length(btrim(nombre)) between 1 and 60),
  slug   text     not null unique
         check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),   -- minúsculas sin acentos: "camisas"
  orden  smallint not null
);

comment on table  public.categorias        is 'Categorías del catálogo (camisas, pantalones, vestidos, chaquetas, zapatos). Las administra el dueño.';
comment on column public.categorias.slug   is 'Identificador para la URL del filtro (?categoria=slug).';
comment on column public.categorias.orden  is 'Orden de aparición en el filtro.';

-- -----------------------------------------------------------------------------
-- prendas: productos a la venta (FR-001, FR-005 a FR-008)
-- -----------------------------------------------------------------------------
create table public.prendas (
  id           uuid          primary key default gen_random_uuid(),
  codigo       text          not null unique
               check (codigo ~ '^[A-Z]{3}-[0-9]{3}$'),       -- ej. CAM-001 (FR-006, FR-030)
  nombre       text          not null
               check (char_length(btrim(nombre)) between 1 and 120),
  descripcion  text          not null,
  precio       numeric(10,2) not null check (precio > 0),   -- dólares (FR-007)
  foto_url     text,                                        -- opcional: sin foto → imagen de reemplazo
  categoria_id smallint      not null
               references public.categorias (id) on delete restrict,
  activa       boolean       not null default true,         -- false → invisible para clientes (FR-041)
  creada_en    timestamptz   not null default now()         -- orden del catálogo (FR-001)
);

comment on table  public.prendas           is 'Prendas a la venta. Las administra el dueño; los clientes solo leen las activas.';
comment on column public.prendas.codigo    is 'Código único visible (formato AAA-000). Forma la URL /prenda/:codigo.';
comment on column public.prendas.foto_url  is 'URL pública de la foto en el bucket "prendas". Vacía = imagen de reemplazo.';
comment on column public.prendas.activa    is 'Si es false, ningún cliente puede leer la prenda.';
comment on column public.prendas.creada_en is 'Fecha de alta; el catálogo se ordena de la más reciente a la más antigua.';

-- Consulta del catálogo: activas, de la más reciente a la más antigua
create index prendas_activa_creada_en_idx on public.prendas (activa, creada_en desc);
-- Búsquedas por clave foránea
create index prendas_categoria_id_idx on public.prendas (categoria_id);

-- -----------------------------------------------------------------------------
-- tallas_prenda: tallas que se pueden elegir para cada prenda (FR-006, FR-009)
-- -----------------------------------------------------------------------------
create table public.tallas_prenda (
  id         bigint   generated always as identity primary key,
  prenda_id  uuid     not null references public.prendas (id) on delete cascade,
  talla      text     not null check (char_length(btrim(talla)) between 1 and 10),
  disponible boolean  not null default true,   -- false = agotada
  orden      smallint not null,
  constraint tallas_prenda_prenda_talla_unica unique (prenda_id, talla)
);

comment on table  public.tallas_prenda            is 'Tallas de cada prenda. Una prenda sin tallas disponibles se muestra como "Agotada".';
comment on column public.tallas_prenda.disponible is 'El dueño la pone en false cuando la talla se agota.';
comment on column public.tallas_prenda.orden      is 'Orden en el selector de tallas.';
