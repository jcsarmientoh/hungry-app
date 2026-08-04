-- Crea automáticamente el perfil en public.comensales cuando alguien se registra
-- (sección 3.7: registro obligatorio solo para pagar, no para navegar).

create or replace function public.handle_new_comensal()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.comensales (id, nombre)
  values (new.id, coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_comensal();
