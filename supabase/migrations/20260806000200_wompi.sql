-- Pagos reales con Wompi. Hasta ahora "pagar" insertaba la transacción
-- directo como pendiente sin pasar por ninguna pasarela — esto separa el
-- estado del PAGO (pago_estado) del estado de ENTREGA (estado, que sigue
-- significando "el anfitrión ya escaneó el QR"), porque son dos eventos
-- del mundo real distintos que antes vivían fusionados en una sola columna.

create type wompi_estado as enum ('pendiente', 'aprobado', 'declinado', 'error');

alter table transacciones add column pago_estado wompi_estado not null default 'pendiente';
alter table transacciones add column wompi_reference text unique;
alter table transacciones add column wompi_id text;

-- El método real solo se conoce cuando Wompi confirma el pago (el comensal
-- lo elige DENTRO del widget de Wompi, no en nuestra UI) — antes de eso no
-- hay nada honesto que guardar aquí.
alter table transacciones alter column metodo_pago drop not null;

create index transacciones_wompi_reference_idx on transacciones(wompi_reference);

-- El webhook de Wompi llega sin sesión de usuario — se actualiza con la
-- service role key desde el route handler, que ignora RLS por diseño.
-- No hace falta una política nueva para eso.
