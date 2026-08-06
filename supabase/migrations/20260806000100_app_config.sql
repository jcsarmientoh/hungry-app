-- Configuración global editable desde Admin → Configuración. Solo se modelan
-- las claves que algo en la app realmente lee (gates de registro, duración de
-- trial, precio Premium) — nada de toggles decorativos que no cambian nada.

create table app_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table app_config enable row level security;

create policy "config es pública" on app_config for select using (true);
create policy "admin edita config" on app_config for all using (is_admin()) with check (is_admin());

grant select on app_config to anon, authenticated;
grant insert, update, delete on app_config to authenticated;

insert into app_config (key, value) values
  ('registro_anfitriones_abierto', 'true'),
  ('registro_comensales_abierto', 'true'),
  ('trial_dias_gratis', '60'),
  ('premium_precio_mensual', '9900')
on conflict (key) do nothing;
