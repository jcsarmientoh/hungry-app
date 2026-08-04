-- Tipo(s) de cocina por establecimiento — usado para la búsqueda con IA y filtros (sección 3.1)
alter table establecimientos add column tipos_cocina text[] not null default array[]::text[];
create index establecimientos_tipos_cocina_idx on establecimientos using gin (tipos_cocina);
