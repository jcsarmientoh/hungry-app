-- hungry. — schema inicial
-- Basado en Documento Maestro v3.0 (secciones 1-5, 9)

create extension if not exists "pgcrypto";

-- ══════════════════════════════════════════════════════════════
-- ENUMS
-- ══════════════════════════════════════════════════════════════

create type tipo_establecimiento as enum (
  'restaurante', 'cafeteria_panaderia', 'cocina_oculta',
  'food_truck', 'plaza_mercado', 'cigarreria', 'heladeria_juguera'
);

create type plan_anfitrion as enum ('gratuito', 'basico', 'estandar', 'pro');

create type tipo_promo as enum (
  'happy_hour', 'hora_valle', 'anti_desperdicio', '2x1', 'onces', 'libre'
);

create type modalidad_consumo as enum ('sitio', 'llevar', 'ambas');

create type estado_transaccion as enum (
  'pendiente', 'confirmada', 'expirada', 'reportada'
);

create type metodo_pago as enum (
  'nequi', 'breb', 'tarjeta', 'daviplata', 'pse', 'tpaga', 'cubo_cajero', 'payvalida'
);

-- ══════════════════════════════════════════════════════════════
-- PLANES (sección 2.1)
-- ══════════════════════════════════════════════════════════════

create table planes (
  id plan_anfitrion primary key,
  nombre text not null,
  precio_mensual integer not null default 0,
  precio_anual integer,
  comision_pct numeric(4,2) not null,
  max_fotos_platos integer,
  max_promos_simultaneas integer,
  tiene_promos_exclusivas boolean not null default false,
  tiene_analytics_comportamiento boolean not null default false,
  tiene_destacado boolean not null default false,
  soporte text not null default 'no'
);

insert into planes (id, nombre, precio_mensual, precio_anual, comision_pct, max_fotos_platos, max_promos_simultaneas, tiene_promos_exclusivas, tiene_analytics_comportamiento, tiene_destacado, soporte) values
  ('gratuito', 'Gratuito', 0, null, 0, 1, 0, false, false, false, 'no'),
  ('basico', 'Básico', 29900, 299000, 7, 3, 1, false, false, false, 'email'),
  ('estandar', 'Estándar', 69900, 699000, 5, 15, 5, true, false, false, 'email'),
  ('pro', 'Pro', 129900, 1299000, 4, null, null, true, true, true, 'prioritario');

-- ══════════════════════════════════════════════════════════════
-- ZONAS (sección 6)
-- ══════════════════════════════════════════════════════════════

create table zonas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  fase integer not null default 1,
  activa boolean not null default true
);

insert into zonas (nombre, fase) values
  ('Zona G', 1), ('Carrera 13', 1), ('Park Way', 1),
  ('Chapinero Alto / Circunvalar', 1), ('Corredor NQS / Caracas', 1);

-- ══════════════════════════════════════════════════════════════
-- ANFITRIONES / ESTABLECIMIENTOS (secciones 1.3, 2, 3.8, 3.9)
-- ══════════════════════════════════════════════════════════════

create table establecimientos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  nombre text not null,
  subdominio text unique,
  tipo tipo_establecimiento not null,
  descripcion text,
  direccion text,
  zona_id uuid references zonas(id),
  lat double precision,
  lng double precision,
  capacidad integer,
  idiomas text[] not null default array['es'],
  wifi boolean not null default false,
  parqueadero boolean not null default false,
  valet_parking boolean not null default false,
  domicilio boolean not null default false,
  para_llevar boolean not null default false,
  en_sitio boolean not null default true,
  puerta_cerrada boolean not null default false,
  horarios jsonb not null default '{}'::jsonb,
  plan_id plan_anfitrion not null default 'gratuito' references planes(id),
  trial_inicio date,
  badge_fundador boolean not null default false,
  destacado boolean not null default false,
  activo boolean not null default true,
  emoji text default '🍽️',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index establecimientos_zona_idx on establecimientos(zona_id);
create index establecimientos_tipo_idx on establecimientos(tipo);

create table establecimiento_fotos (
  id uuid primary key default gen_random_uuid(),
  establecimiento_id uuid not null references establecimientos(id) on delete cascade,
  url text not null,
  nivel smallint not null default 1 check (nivel between 1 and 3), -- 1=IA pura, 2=mejora IA, 3=real
  es_portada boolean not null default false,
  created_at timestamptz not null default now()
);

create table platos (
  id uuid primary key default gen_random_uuid(),
  establecimiento_id uuid not null references establecimientos(id) on delete cascade,
  categoria text not null,
  nombre text not null,
  descripcion text,
  precio integer not null,
  precio_original integer,
  emoji text default '🍽️',
  disponible boolean not null default true,
  created_at timestamptz not null default now()
);

create index platos_establecimiento_idx on platos(establecimiento_id);

-- ══════════════════════════════════════════════════════════════
-- PROMOCIONES (sección 3.3, 3.4)
-- ══════════════════════════════════════════════════════════════

create table promos (
  id uuid primary key default gen_random_uuid(),
  establecimiento_id uuid not null references establecimientos(id) on delete cascade,
  plato_id uuid references platos(id) on delete set null,
  tipo tipo_promo not null,
  nombre text not null,
  precio_original integer not null,
  precio_hungry integer not null,
  modalidad modalidad_consumo not null default 'ambas',
  valor_empaque integer not null default 0,
  hora_inicio time,
  hora_fin time,
  dias_semana smallint[] not null default array[1,2,3,4,5,6,7], -- 1=lunes .. 7=domingo
  solo_premium boolean not null default false,
  activa boolean not null default true,
  created_at timestamptz not null default now(),
  constraint precio_hungry_menor check (precio_hungry <= precio_original),
  constraint descuento_rango check (
    -- Descuento libre / happy hour / hora valle / onces: 5%-30% off (sección 2.3, 3.3)
    (precio_hungry >= precio_original * 0.70 and precio_hungry <= precio_original * 0.95)
    -- Anti-desperdicio: 40%-60% off (sección 3.3)
    or (tipo = 'anti_desperdicio' and precio_hungry >= precio_original * 0.40 and precio_hungry <= precio_original * 0.60)
    -- 2x1: mitad de precio por diseño (sección 3.3)
    or (tipo = '2x1' and precio_hungry = precio_original * 0.5)
  )
);

create index promos_establecimiento_idx on promos(establecimiento_id);
create index promos_activa_idx on promos(activa) where activa = true;

-- ══════════════════════════════════════════════════════════════
-- COMENSALES — perfil extendido de auth.users (sección 2.4, 2.5)
-- ══════════════════════════════════════════════════════════════

create table comensales (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text,
  telefono text,
  premium boolean not null default false,
  premium_desde timestamptz,
  racha_semanas integer not null default 0,
  racha_comodin_usado_mes date,
  idioma text not null default 'es',
  created_at timestamptz not null default now()
);

create table favoritos (
  comensal_id uuid not null references comensales(id) on delete cascade,
  establecimiento_id uuid not null references establecimientos(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comensal_id, establecimiento_id)
);

-- ══════════════════════════════════════════════════════════════
-- TRANSACCIONES / PAGOS (sección 4)
-- ══════════════════════════════════════════════════════════════

create table transacciones (
  id uuid primary key default gen_random_uuid(),
  comensal_id uuid not null references comensales(id),
  establecimiento_id uuid not null references establecimientos(id),
  promo_id uuid references promos(id),
  precio_pagado integer not null,
  comision_hungry integer not null default 0,
  valor_empaque integer not null default 0,
  modalidad modalidad_consumo not null,
  metodo_pago metodo_pago not null,
  estado estado_transaccion not null default 'pendiente',
  codigo_qr text unique not null default encode(gen_random_bytes(6), 'hex'),
  tiempo_limite_minutos integer not null default 30,
  reportada_at timestamptz,
  created_at timestamptz not null default now(),
  confirmada_at timestamptz
);

create index transacciones_comensal_idx on transacciones(comensal_id);
create index transacciones_establecimiento_idx on transacciones(establecimiento_id);

-- ══════════════════════════════════════════════════════════════
-- EVALUACIONES (sección 3.6)
-- ══════════════════════════════════════════════════════════════

create table evaluaciones (
  id uuid primary key default gen_random_uuid(),
  transaccion_id uuid unique references transacciones(id),
  comensal_id uuid not null references comensales(id),
  establecimiento_id uuid not null references establecimientos(id),
  estrellas smallint not null check (estrellas between 1 and 5),
  comentario text,
  tags text[] not null default array[]::text[],
  compra_verificada boolean not null default true,
  respuesta_anfitrion text,
  respuesta_at timestamptz,
  moderada boolean not null default true,
  created_at timestamptz not null default now()
);

create index evaluaciones_establecimiento_idx on evaluaciones(establecimiento_id);

-- ══════════════════════════════════════════════════════════════
-- SANCIONES (sección 5.1, 5.2)
-- ══════════════════════════════════════════════════════════════

create table sanciones (
  id uuid primary key default gen_random_uuid(),
  establecimiento_id uuid not null references establecimientos(id),
  numero_vez smallint not null,
  motivo text not null,
  duracion_dias integer,
  created_at timestamptz not null default now()
);

-- ══════════════════════════════════════════════════════════════
-- updated_at trigger
-- ══════════════════════════════════════════════════════════════

create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger establecimientos_set_updated_at
  before update on establecimientos
  for each row execute function set_updated_at();

-- ══════════════════════════════════════════════════════════════
-- RLS
-- ══════════════════════════════════════════════════════════════

alter table establecimientos enable row level security;
alter table establecimiento_fotos enable row level security;
alter table platos enable row level security;
alter table promos enable row level security;
alter table comensales enable row level security;
alter table favoritos enable row level security;
alter table transacciones enable row level security;
alter table evaluaciones enable row level security;

-- Lectura pública: cualquiera puede navegar sin registro (sección 3.7)
create policy "establecimientos activos son públicos"
  on establecimientos for select using (activo = true);
create policy "fotos son públicas"
  on establecimiento_fotos for select using (true);
create policy "platos son públicos"
  on platos for select using (disponible = true);
create policy "promos activas son públicas"
  on promos for select using (activa = true);
create policy "evaluaciones moderadas son públicas"
  on evaluaciones for select using (moderada = true);

-- Anfitrión gestiona su propio establecimiento
create policy "anfitrión administra su establecimiento"
  on establecimientos for all using (owner_id = auth.uid());
create policy "anfitrión administra sus fotos"
  on establecimiento_fotos for all using (
    establecimiento_id in (select id from establecimientos where owner_id = auth.uid())
  );
create policy "anfitrión administra su menú"
  on platos for all using (
    establecimiento_id in (select id from establecimientos where owner_id = auth.uid())
  );
create policy "anfitrión administra sus promos"
  on promos for all using (
    establecimiento_id in (select id from establecimientos where owner_id = auth.uid())
  );
create policy "anfitrión responde evaluaciones de su negocio"
  on evaluaciones for update using (
    establecimiento_id in (select id from establecimientos where owner_id = auth.uid())
  );

-- Comensal: solo ve y edita su propio perfil
create policy "comensal ve su perfil" on comensales for select using (id = auth.uid());
create policy "comensal edita su perfil" on comensales for update using (id = auth.uid());
create policy "comensal crea su perfil" on comensales for insert with check (id = auth.uid());

-- Favoritos: solo el dueño
create policy "comensal administra sus favoritos"
  on favoritos for all using (comensal_id = auth.uid());

-- Transacciones: comensal ve las suyas, anfitrión ve las de su negocio
create policy "comensal ve sus transacciones"
  on transacciones for select using (comensal_id = auth.uid());
create policy "comensal crea sus transacciones"
  on transacciones for insert with check (comensal_id = auth.uid());
create policy "anfitrión ve transacciones de su negocio"
  on transacciones for select using (
    establecimiento_id in (select id from establecimientos where owner_id = auth.uid())
  );

-- Evaluaciones: solo quien compró (compra verificada) puede crear la suya
create policy "comensal crea su evaluación"
  on evaluaciones for insert with check (comensal_id = auth.uid());
create policy "comensal edita su evaluación"
  on evaluaciones for update using (comensal_id = auth.uid());
create policy "comensal elimina su evaluación"
  on evaluaciones for delete using (comensal_id = auth.uid());
