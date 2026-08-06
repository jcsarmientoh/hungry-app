-- Bucket real para fotos de establecimiento (antes la pestaña "Fotos" de
-- Anfitrión era puramente ilustrativa — no había dónde subir nada).
-- Convención de rutas: {establecimiento_id}/{archivo}, así las políticas
-- pueden verificar dueño por el primer segmento de la ruta sin tabla aparte.

insert into storage.buckets (id, name, public)
values ('establecimiento-fotos', 'establecimiento-fotos', true)
on conflict (id) do nothing;

create policy "fotos de storage son públicas"
  on storage.objects for select
  using (bucket_id = 'establecimiento-fotos');

create policy "anfitrión sube fotos de su establecimiento"
  on storage.objects for insert
  with check (
    bucket_id = 'establecimiento-fotos'
    and (storage.foldername(name))[1] in (select id::text from establecimientos where owner_id = auth.uid())
  );

create policy "anfitrión borra fotos de su establecimiento"
  on storage.objects for delete
  using (
    bucket_id = 'establecimiento-fotos'
    and (storage.foldername(name))[1] in (select id::text from establecimientos where owner_id = auth.uid())
  );

-- La política "anfitrión administra sus fotos" (for all, sin WITH CHECK propio)
-- de la migración inicial le permitiría insertar directo con estado='aprobado'
-- o revertirlo él mismo tras un rechazo — se salta la moderación por completo.
-- La reemplazamos por tres políticas angostas: puede ver e insertar (solo en
-- estado pendiente) y borrar sus propias fotos, pero no puede transicionar el
-- estado — eso queda exclusivamente para "admin administra fotos".
drop policy "anfitrión administra sus fotos" on establecimiento_fotos;

create policy "anfitrión ve sus fotos"
  on establecimiento_fotos for select
  using (establecimiento_id in (select id from establecimientos where owner_id = auth.uid()));

create policy "anfitrión inserta fila de foto pendiente"
  on establecimiento_fotos for insert
  with check (
    establecimiento_id in (select id from establecimientos where owner_id = auth.uid())
    and estado = 'pendiente'
  );

create policy "anfitrión borra sus fotos"
  on establecimiento_fotos for delete
  using (establecimiento_id in (select id from establecimientos where owner_id = auth.uid()));
