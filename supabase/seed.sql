-- Datos de ejemplo — mismos establecimientos que usaba el mock-data.ts original,
-- para poder migrar el front de datos estáticos a Supabase sin cambiar lo que se ve.

insert into zonas (id, nombre, fase, estado, meta_anfitriones) values
  ('00000000-0000-0000-0000-000000000001', 'Zona G', 1, 'activa', 60),
  ('00000000-0000-0000-0000-000000000002', 'Usaquén', 2, 'onboarding', 60),
  ('00000000-0000-0000-0000-000000000003', 'Kennedy', 3, 'planeacion', 60),
  ('00000000-0000-0000-0000-000000000004', 'Suba', 3, 'futura', 60)
on conflict do nothing;

insert into establecimientos (id, nombre, subdominio, tipo, tipos_cocina, descripcion, direccion, zona_id, emoji, wifi, para_llevar, en_sitio, activo, plan_id, badge_fundador) values
  ('10000000-0000-0000-0000-000000000001', 'La Cocina de Doña Rosa', 'donarosa', 'cocina_oculta', array['Criolla','Casera'], 'Cocina en casa con sazón criolla tradicional.', 'Calle 67, Chapinero', '00000000-0000-0000-0000-000000000001', '🍲', true, true, true, true, 'estandar', true),
  ('10000000-0000-0000-0000-000000000002', 'Wok & Roll', 'wokandroll', 'restaurante', array['Oriental'], 'Cocina oriental rápida y fresca.', 'Carrera 7, Usaquén', '00000000-0000-0000-0000-000000000002', '🥢', true, true, true, true, 'basico', false),
  ('10000000-0000-0000-0000-000000000003', 'Pan de Cada Día', 'pandecadadia', 'cafeteria_panaderia', array['Panadería','Desayunos'], 'Panadería artesanal, desayunos y onces.', 'Park Way', '00000000-0000-0000-0000-000000000001', '🥐', true, true, true, true, 'gratuito', false),
  ('10000000-0000-0000-0000-000000000004', 'El Rincón Paisa', 'rinconpaisa', 'restaurante', array['Criolla'], 'Comida típica paisa, bandeja y más.', 'Carrera 13, Chapinero', '00000000-0000-0000-0000-000000000001', '🍗', false, false, true, true, 'pro', true),
  ('10000000-0000-0000-0000-000000000005', 'Verde Chapinero', 'verdechapinero', 'restaurante', array['Vegetariana','Vegana'], 'Restaurante vegetariano y vegano en el corazón de Chapinero.', 'Calle 63 #7-21, Chapinero', '00000000-0000-0000-0000-000000000001', '🌱', true, true, true, true, 'estandar', false),
  ('10000000-0000-0000-0000-000000000006', 'Café Lourdes', 'cafelourdes', 'cafeteria_panaderia', array['Cafetería','Desayunos'], 'Cafetería de barrio, desayunos económicos.', 'Calle 63, Chapinero', '00000000-0000-0000-0000-000000000001', '☕', true, true, true, true, 'basico', false),
  ('10000000-0000-0000-0000-000000000007', 'Sazón Chapineruno', 'sazonchapineruno', 'cocina_oculta', array['Criolla'], 'Dark kitchen de comida criolla casera.', 'Calle 71, Chapinero', '00000000-0000-0000-0000-000000000001', '🥘', false, true, true, true, 'estandar', false),
  ('10000000-0000-0000-0000-000000000008', 'Pizzería Nápoles', 'pizzerianapoles', 'restaurante', array['Italiana'], 'Pizza artesanal al horno de leña.', 'Carrera 7, Usaquén', '00000000-0000-0000-0000-000000000002', '🍕', true, true, true, false, 'pro', false)
on conflict (id) do nothing;

-- Sanciones de ejemplo: caso de bypass reincidente que terminó en suspensión
-- (mismo criterio que el Documento Maestro — 2da vez reincidente = suspende).
insert into sanciones (establecimiento_id, numero_vez, tipo, motivo, duracion_dias) values
  ('10000000-0000-0000-0000-000000000008', 1, 'advertencia', 'Primer reporte de bypass (cobro fuera de la app).', null),
  ('10000000-0000-0000-0000-000000000008', 2, 'suspension', 'Segundo reporte de bypass — suspendido 1 mes.', 30)
on conflict do nothing;

insert into platos (establecimiento_id, categoria, nombre, descripcion, precio, precio_original, emoji) values
  ('10000000-0000-0000-0000-000000000005', 'Platos fuertes', 'Bandeja verde', 'Frijoles, arroz integral, aguacate, plátano y proteína vegetal', 15300, 18000, '🥘'),
  ('10000000-0000-0000-0000-000000000005', 'Platos fuertes', 'Curry de lentejas', 'Lentejas rojas, leche de coco, jengibre y arroz basmati', 16150, 19000, '🍛'),
  ('10000000-0000-0000-0000-000000000005', 'Platos fuertes', 'Tacos de champiñón', 'Champiñones salteados, guacamole y pico de gallo en tortilla de maíz', 14450, 17000, '🌮'),
  ('10000000-0000-0000-0000-000000000005', 'Ensaladas', 'Ensalada de quinoa', 'Quinoa, espinaca, tomate cherry, nueces y aderezo de limón', 12750, 15000, '🥗'),
  ('10000000-0000-0000-0000-000000000005', 'Bebidas', 'Jugo verde detox', 'Espinaca, manzana verde, jengibre y pepino', 6800, 8000, '🥤'),
  ('10000000-0000-0000-0000-000000000001', 'Platos fuertes', 'Bandeja paisa', 'Frijoles, arroz, chicharrón, carne molida, chorizo, huevo y arepa', 18000, 22000, '🍲'),
  ('10000000-0000-0000-0000-000000000001', 'Platos fuertes', 'Sancocho de gallina', 'Sancocho tradicional con papa, yuca, plátano y mazorca', 17000, 20000, '🍛'),
  ('10000000-0000-0000-0000-000000000002', 'Platos fuertes', 'Wok de vegetales', 'Vegetales salteados con salsa de soya y jengibre', 16000, 20000, '🥢'),
  ('10000000-0000-0000-0000-000000000002', 'Platos fuertes', 'Ramen picante', 'Caldo picante, huevo marinado, cerdo y fideos frescos', 21000, 25000, '🍜'),
  ('10000000-0000-0000-0000-000000000008', 'Pizzas', 'Pizza margarita', 'Salsa de tomate, mozzarella fresca y albahaca', 18000, 18000, '🍕'),
  ('10000000-0000-0000-0000-000000000008', 'Pizzas', 'Pizza pepperoni', 'Salsa de tomate, mozzarella y pepperoni artesanal', 22000, 22000, '🍕')
on conflict do nothing;

insert into promos (id, establecimiento_id, tipo, nombre, precio_original, precio_hungry, modalidad, valor_empaque, activa, solo_premium) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'libre', 'Almuerzo ejecutivo', 22000, 18000, 'ambas', 800, true, false),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'happy_hour', 'Happy hour wok', 25000, 19000, 'ambas', 800, true, false),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000008', '2x1', '2x1 pizza margarita', 18000, 9000, 'ambas', 1000, true, true),
  ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000007', 'anti_desperdicio', 'Promo de cierre', 20000, 10000, 'ambas', 800, true, false),
  ('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000004', 'hora_valle', 'Hora valle paisa', 15000, 12750, 'ambas', 800, true, false),
  ('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000003', 'onces', 'Onces pandebono + café', 8000, 6800, 'ambas', 0, true, false)
on conflict (id) do nothing;
