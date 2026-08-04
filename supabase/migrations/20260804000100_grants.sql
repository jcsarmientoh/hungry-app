-- Privilegios de rol — RLS restringe filas, pero Postgres también exige GRANT a nivel de tabla.

grant usage on schema public to anon, authenticated;

-- Lectura pública (navegar sin registro — sección 3.7)
grant select on planes, zonas, establecimientos, establecimiento_fotos, platos, promos, evaluaciones
  to anon, authenticated;

-- Escritura de usuarios autenticados (RLS acota a sus propias filas)
grant select, insert, update, delete on comensales, favoritos, transacciones
  to authenticated;
grant insert, update, delete on evaluaciones to authenticated;
grant insert, update, delete on establecimientos, establecimiento_fotos, platos, promos
  to authenticated;

grant usage on all sequences in schema public to anon, authenticated;

alter default privileges in schema public grant select on tables to anon, authenticated;
alter default privileges in schema public grant insert, update, delete on tables to authenticated;
