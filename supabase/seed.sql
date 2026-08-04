-- Datos de ejemplo — mismos establecimientos que src/lib/mock-data.ts,
-- para poder migrar el front de datos estáticos a Supabase sin cambiar lo que se ve.

insert into zonas (id, nombre, fase) values
  ('00000000-0000-0000-0000-000000000001', 'Zona G', 1)
on conflict do nothing;

insert into establecimientos (id, nombre, subdominio, tipo, descripcion, direccion, zona_id, emoji, wifi, para_llevar, en_sitio, activo, plan_id, badge_fundador) values
  ('10000000-0000-0000-0000-000000000001', 'La Cocina de Doña Rosa', 'donarosa', 'cocina_oculta', 'Cocina en casa con sazón criolla tradicional.', 'Calle 67, Chapinero', '00000000-0000-0000-0000-000000000001', '🍲', true, true, true, true, 'estandar', true),
  ('10000000-0000-0000-0000-000000000002', 'Wok & Roll', 'wokandroll', 'restaurante', 'Cocina oriental rápida y fresca.', 'Carrera 7, Chapinero', '00000000-0000-0000-0000-000000000001', '🥢', true, true, true, true, 'basico', false),
  ('10000000-0000-0000-0000-000000000003', 'Pan de Cada Día', 'pandecadadia', 'cafeteria_panaderia', 'Panadería artesanal, desayunos y onces.', 'Park Way', '00000000-0000-0000-0000-000000000001', '🥐', true, true, true, true, 'gratuito', false),
  ('10000000-0000-0000-0000-000000000004', 'El Rincón Paisa', 'rinconpaisa', 'restaurante', 'Comida típica paisa, bandeja y más.', 'Carrera 13, Chapinero', '00000000-0000-0000-0000-000000000001', '🍗', false, false, true, true, 'pro', true),
  ('10000000-0000-0000-0000-000000000005', 'Verde Chapinero', 'verdechapinero', 'restaurante', 'Restaurante vegetariano y vegano en el corazón de Chapinero.', 'Calle 63 #7-21, Chapinero', '00000000-0000-0000-0000-000000000001', '🌱', true, true, true, true, 'estandar', false),
  ('10000000-0000-0000-0000-000000000006', 'Café Lourdes', 'cafelourdes', 'cafeteria_panaderia', 'Cafetería de barrio, desayunos económicos.', 'Calle 63, Chapinero', '00000000-0000-0000-0000-000000000001', '☕', true, true, true, true, 'basico', false),
  ('10000000-0000-0000-0000-000000000007', 'Sazón Chapineruno', 'sazonchapineruno', 'cocina_oculta', 'Dark kitchen de comida criolla casera.', 'Calle 71, Chapinero', '00000000-0000-0000-0000-000000000001', '🥘', false, true, true, true, 'estandar', false),
  ('10000000-0000-0000-0000-000000000008', 'Pizzería Nápoles', 'pizzerianapoles', 'restaurante', 'Pizza artesanal al horno de leña.', 'Zona G, Chapinero', '00000000-0000-0000-0000-000000000001', '🍕', true, true, true, true, 'pro', false)
on conflict (id) do nothing;

insert into platos (establecimiento_id, categoria, nombre, descripcion, precio, precio_original, emoji) values
  ('10000000-0000-0000-0000-000000000005', 'Platos fuertes', 'Bandeja verde', 'Frijoles, arroz integral, aguacate, plátano y proteína vegetal', 15300, 18000, '🥘'),
  ('10000000-0000-0000-0000-000000000005', 'Platos fuertes', 'Curry de lentejas', 'Lentejas rojas, leche de coco, jengibre y arroz basmati', 16150, 19000, '🍛'),
  ('10000000-0000-0000-0000-000000000005', 'Platos fuertes', 'Tacos de champiñón', 'Champiñones salteados, guacamole y pico de gallo en tortilla de maíz', 14450, 17000, '🌮'),
  ('10000000-0000-0000-0000-000000000005', 'Ensaladas', 'Ensalada de quinoa', 'Quinoa, espinaca, tomate cherry, nueces y aderezo de limón', 12750, 15000, '🥗'),
  ('10000000-0000-0000-0000-000000000005', 'Bebidas', 'Jugo verde detox', 'Espinaca, manzana verde, jengibre y pepino', 6800, 8000, '🥤');

insert into promos (establecimiento_id, tipo, nombre, precio_original, precio_hungry, modalidad, valor_empaque, activa, solo_premium) values
  ('10000000-0000-0000-0000-000000000001', 'libre', 'Almuerzo ejecutivo', 22000, 18000, 'ambas', 800, true, false),
  ('10000000-0000-0000-0000-000000000002', 'happy_hour', 'Happy hour wok', 25000, 19000, 'ambas', 800, true, false),
  ('10000000-0000-0000-0000-000000000008', '2x1', '2x1 pizza margarita', 18000, 9000, 'ambas', 1000, true, true),
  ('10000000-0000-0000-0000-000000000007', 'anti_desperdicio', 'Promo de cierre', 20000, 10000, 'ambas', 800, true, false);
