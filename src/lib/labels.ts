// Etiquetas de presentación compartidas por código de servidor y de cliente.
// No debe importar nada de @/lib/supabase/server (usa next/headers, rompe bundles de cliente).

export const TIPO_LABEL: Record<string, string> = {
  restaurante: "Restaurante",
  cafeteria_panaderia: "Cafetería / Panadería",
  cocina_oculta: "Cocina en casa",
  food_truck: "Food truck",
  plaza_mercado: "Plaza de mercado",
  cigarreria: "Cigarrería",
  heladeria_juguera: "Heladería / Juguería",
};
