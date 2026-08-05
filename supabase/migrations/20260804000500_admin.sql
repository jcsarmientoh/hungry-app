-- Soporte para el panel Admin (Panel Servidor): flag de administrador, estados de
-- moderación que faltaban, y las tablas nuevas que la analítica del mockup necesitaba
-- (picks editoriales, log de cambios). Todo lo que no tiene un modelo de datos real
-- todavía (rachas ya existían en comensales, pero listas de espera de zona, criterios
-- de activación, analítica de comportamiento) se queda ilustrativo en el front.

-- ══════════════════════════════════════════════════════════════
-- ADMIN: flag + función de chequeo reutilizable
-- ══════════════════════════════════════════════════════════════

alter table comensales add column es_admin boolean not null default false;

-- El admin necesita mostrar el email de cada comensal, pero auth.users no es
-- accesible vía PostgREST con la anon/authenticated key (requiere service role).
-- Más simple: copiar el email a public.comensales al momento del registro.
alter table comensales add column email text;

create or replace function public.handle_new_comensal()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.comensales (id, nombre, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1)), new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

-- security definer: evita recursión de RLS al consultar comensales desde políticas
-- de OTRAS tablas, y se reutiliza en todas las políticas de admin de este archivo.
create or replace function is_admin()
returns boolean
language sql security definer stable
set search_path = public
as $$
  select coalesce((select es_admin from comensales where id = auth.uid()), false);
$$;

-- security definer también: sin esto, un usuario sin permisos vería su propia
-- fila nada más (por la política "comensal ve su perfil") y el chequeo de bootstrap
-- de abajo pensaría erróneamente que no existe ningún admin todavía, incluso
-- cuando ya hay uno — permitiendo que cualquiera se auto-promueva.
create or replace function any_admin_exists()
returns boolean
language sql security definer stable
set search_path = public
as $$
  select exists (select 1 from comensales where es_admin);
$$;

-- La política "comensal edita su perfil" de la migración inicial no restringe qué
-- columnas se pueden cambiar — sin esta corrección, cualquier usuario autenticado
-- podría auto-asignarse es_admin=true directamente vía esa política genérica.
-- La reemplazamos por una que bloquea cambios a es_admin salvo por la política de
-- bootstrap explícita de abajo.
drop policy "comensal edita su perfil" on comensales;
create policy "comensal edita su perfil"
  on comensales for update
  using (id = auth.uid())
  with check (id = auth.uid() and es_admin = (select es_admin from comensales where id = auth.uid()));

-- Bootstrap: un usuario puede auto-asignarse es_admin=true únicamente si todavía
-- no existe ningún admin (mismo patrón que "reclamar establecimiento sin dueño").
create policy "primer admin se autoasigna"
  on comensales for update
  using (id = auth.uid())
  with check (id = auth.uid() and not any_admin_exists());

create policy "admin administra comensales"
  on comensales for all using (is_admin()) with check (is_admin());

-- ══════════════════════════════════════════════════════════════
-- ESTABLECIMIENTOS: el admin necesita ver y suspender TODOS, no solo activo=true
-- ══════════════════════════════════════════════════════════════

create policy "admin administra establecimientos"
  on establecimientos for all using (is_admin()) with check (is_admin());

-- ══════════════════════════════════════════════════════════════
-- EVALUACIONES: estado de moderación explícito (antes solo existía "moderada")
-- ══════════════════════════════════════════════════════════════

create type estado_evaluacion as enum ('pendiente', 'publicada', 'oculta', 'reportada');

alter table evaluaciones add column estado estado_evaluacion not null default 'publicada';
update evaluaciones set estado = case when moderada then 'publicada' else 'oculta' end::estado_evaluacion;

drop policy "evaluaciones moderadas son públicas" on evaluaciones;
create policy "evaluaciones publicadas son públicas"
  on evaluaciones for select using (estado = 'publicada');

create policy "admin administra evaluaciones"
  on evaluaciones for all using (is_admin()) with check (is_admin());

-- ══════════════════════════════════════════════════════════════
-- SANCIONES: tipo explícito + acceso de admin (antes sin RLS, tabla sin usar)
-- ══════════════════════════════════════════════════════════════

alter table sanciones add column tipo text not null default 'advertencia' check (tipo in ('advertencia', 'suspension'));
alter table sanciones enable row level security;

create policy "admin administra sanciones"
  on sanciones for all using (is_admin()) with check (is_admin());
create policy "anfitrión ve sus sanciones"
  on sanciones for select using (
    establecimiento_id in (select id from establecimientos where owner_id = auth.uid())
  );

grant select, insert, update, delete on sanciones to authenticated;

-- ══════════════════════════════════════════════════════════════
-- ZONAS: ciclo de vida de expansión (antes solo nombre/fase/activa, sin RLS)
-- ══════════════════════════════════════════════════════════════

alter table zonas add column estado text not null default 'activa' check (estado in ('activa', 'onboarding', 'planeacion', 'futura'));
alter table zonas add column meta_anfitriones integer not null default 60;
alter table zonas enable row level security;

create policy "zonas son públicas" on zonas for select using (true);
create policy "admin administra zonas" on zonas for all using (is_admin()) with check (is_admin());

grant update, insert, delete on zonas to authenticated;

-- ══════════════════════════════════════════════════════════════
-- TRANSACCIONES: distinguir comisión adeudada de comisión ya transferida
-- ══════════════════════════════════════════════════════════════

alter table transacciones add column transferido boolean not null default false;
alter table transacciones add column transferida_at timestamptz;

create policy "admin ve y transfiere transacciones"
  on transacciones for all using (is_admin()) with check (is_admin());

-- ══════════════════════════════════════════════════════════════
-- ESTABLECIMIENTO_FOTOS: cola de moderación (antes sin estado, sin RLS)
-- ══════════════════════════════════════════════════════════════

alter table establecimiento_fotos add column estado text not null default 'aprobado' check (estado in ('pendiente', 'aprobado', 'rechazado', 'reportado'));

-- Reemplaza la política "fotos son públicas" (using true) de la migración inicial —
-- ahora solo lo aprobado es público. La política de anfitrión ya existe, se conserva.
drop policy "fotos son públicas" on establecimiento_fotos;
create policy "fotos aprobadas son públicas" on establecimiento_fotos for select using (estado = 'aprobado');
create policy "admin administra fotos" on establecimiento_fotos for all using (is_admin()) with check (is_admin());

-- ══════════════════════════════════════════════════════════════
-- PLANES: exponer edición de precio/comisión al admin (antes sin RLS)
-- ══════════════════════════════════════════════════════════════

alter table planes enable row level security;
create policy "planes son públicos" on planes for select using (true);
create policy "admin edita planes" on planes for update using (is_admin()) with check (is_admin());

grant update on planes to authenticated;

-- ══════════════════════════════════════════════════════════════
-- PICKS EDITORIALES (contenido curado para el feed del comensal)
-- ══════════════════════════════════════════════════════════════

create table picks_editoriales (
  id uuid primary key default gen_random_uuid(),
  establecimiento_id uuid not null references establecimientos(id) on delete cascade,
  caption text not null,
  orden integer not null default 0,
  created_at timestamptz not null default now()
);

alter table picks_editoriales enable row level security;
create policy "picks son públicos" on picks_editoriales for select using (true);
create policy "admin administra picks" on picks_editoriales for all using (is_admin()) with check (is_admin());

grant select on picks_editoriales to anon, authenticated;
grant insert, update, delete on picks_editoriales to authenticated;

-- ══════════════════════════════════════════════════════════════
-- ADMIN_LOG (log de cambios — solo visible/editable por admins)
-- ══════════════════════════════════════════════════════════════

create table admin_log (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references auth.users(id),
  texto text not null,
  created_at timestamptz not null default now()
);

alter table admin_log enable row level security;
create policy "admin ve y escribe el log" on admin_log for all using (is_admin()) with check (is_admin());

grant select, insert on admin_log to authenticated;
