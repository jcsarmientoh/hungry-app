-- Soporte para la app Anfitrión: estado abierto/cerrado en tiempo real (Operación hoy)
-- y stock por plato (para pausar automáticamente cuando se agota).

alter table establecimientos add column abierto_ahora boolean not null default true;
alter table establecimientos add column telefono text;
alter table platos add column stock integer; -- null = sin límite de stock

-- Un anfitrión solo debería tener un establecimiento por ahora (multisede es fase futura).
create unique index establecimientos_owner_unique on establecimientos(owner_id) where owner_id is not null;

-- Permite que un usuario recién registrado "reclame" un establecimiento sin dueño
-- (la política general de UPDATE exige owner_id = auth.uid(), lo cual es imposible
-- la primera vez porque owner_id todavía es null).
create policy "reclamar establecimiento sin dueño"
  on establecimientos for update
  using (owner_id is null)
  with check (owner_id = auth.uid());

-- Realtime: el comensal escucha su propia transacción para saber en vivo cuándo
-- el anfitrión confirma la entrega (Operación hoy → QR) sin tener que recargar.
alter publication supabase_realtime add table transacciones;

-- Faltaba: el anfitrión solo podía VER sus transacciones, no confirmarlas.
-- Sin esta política, confirmarEntregaQR() fallaba en silencio (RLS bloqueaba
-- el UPDATE sin lanzar error porque simplemente no afectaba ninguna fila).
create policy "anfitrión confirma transacciones de su negocio"
  on transacciones for update
  using (establecimiento_id in (select id from establecimientos where owner_id = auth.uid()))
  with check (establecimiento_id in (select id from establecimientos where owner_id = auth.uid()));
