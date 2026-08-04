export interface ResultadoBusqueda {
  emoji: string;
  nombre: string;
  tipo: string;
  tags: string[];
  distMin: number;
  precio: string;
  abierto: boolean;
}

export const SUGERENCIAS = [
  { icon: "🔥", text: "Promos activas ahora cerca de mí" },
  { icon: "🍲", text: "Almuerzo corriente barato" },
  { icon: "⏰", text: "Hora valle — descuentos ahora" },
  { icon: "🌿", text: "Comida vegetariana cerca" },
  { icon: "☕", text: "Desayunos disponibles" },
  { icon: "🎉", text: "Happy hour hoy" },
];

export const FILTRO_OPCIONES: Record<string, { label: string; opts: string[] }> = {
  cocina: {
    label: "Tipo de cocina",
    opts: ["Criolla", "Italiana", "Vegetariana", "Vegana", "Oriental", "Árabe", "Rápida", "Panadería", "Mariscos"],
  },
  menu: {
    label: "Tipo de menú",
    opts: ["Almuerzo corriente", "Ejecutivo", "Desayunos", "Onces", "À la carte"],
  },
  promo: {
    label: "Promoción",
    opts: ["Happy hour", "Hora valle", "Anti-desperdicio", "2x1", "Sin promo"],
  },
  precio: {
    label: "Presupuesto",
    opts: ["$ Menos de $15k", "$$ $15k–$30k", "$$$ Más de $30k"],
  },
  modalidad: {
    label: "Modalidad",
    opts: ["En sitio", "Para llevar", "Domicilio"],
  },
};

export const RESULTADOS_BUSQUEDA: ResultadoBusqueda[] = [
  { emoji: "🍲", nombre: "La Cocina de Doña Rosa", tipo: "Cocina en casa · Cl 67", tags: ["Criolla", "🔥 Promo activa"], distMin: 3, precio: "Desde $18.000", abierto: true },
  { emoji: "🌿", nombre: "Verde Chapinero", tipo: "Restaurante · Cl 63", tags: ["Vegetariana", "Vegana"], distMin: 14, precio: "Desde $14.400", abierto: false },
  { emoji: "🥘", nombre: "Sazón Chapineruno", tipo: "Dark kitchen · Cl 71", tags: ["Criolla", "🔥 Promo activa"], distMin: 8, precio: "Desde $16.000", abierto: true },
  { emoji: "☕", nombre: "Pan de Cada Día", tipo: "Panadería · Park Way", tags: ["Desayunos", "Panadería"], distMin: 6, precio: "Desde $4.500", abierto: true },
  { emoji: "🥢", nombre: "Wok & Roll", tipo: "Restaurante · Cr 7", tags: ["Oriental", "Happy hour"], distMin: 11, precio: "Desde $19.000", abierto: true },
  { emoji: "🍗", nombre: "El Rincón Paisa", tipo: "Restaurante · Cr 13", tags: ["Criolla", "💎 Premium"], distMin: 5, precio: "Desde $15.000", abierto: true },
];

export interface IaChips {
  cocina: string | null;
  presupuesto: string | null;
  promo: string | null;
  menu: string | null;
  modalidad: string | null;
}

export const IA_CHIP_VACIO: IaChips = {
  cocina: null,
  presupuesto: null,
  promo: null,
  menu: null,
  modalidad: null,
};

export function interpretarIA(valor: string): IaChips {
  const lower = valor.toLowerCase();
  const chips: IaChips = { ...IA_CHIP_VACIO };

  if (lower.includes("vegetar") || lower.includes("vegano") || lower.includes("vegan")) chips.cocina = "Vegetariana";
  else if (lower.includes("criolla") || lower.includes("bandeja") || lower.includes("casera")) chips.cocina = "Criolla";
  else if (lower.includes("oriental") || lower.includes("wok") || lower.includes("japones")) chips.cocina = "Oriental";

  if (lower.includes("barato") || lower.includes("economico") || lower.includes("económico") || lower.includes("15") || lower.includes("poco"))
    chips.presupuesto = "$ Menos de $15k";
  else if (lower.includes("ejecutivo") || lower.includes("ejecutiva")) chips.presupuesto = "$$ $15k–$30k";

  if (lower.includes("happy") || lower.includes("promo") || lower.includes("descuento") || lower.includes("oferta")) chips.promo = "Happy hour";
  else if (lower.includes("valle") || lower.includes("hora baja")) chips.promo = "Hora valle";
  else if (lower.includes("anti") || lower.includes("desperdicio") || lower.includes("cierre")) chips.promo = "Anti-desperdicio";

  if (lower.includes("almuerzo")) chips.menu = "Almuerzo corriente";
  else if (lower.includes("desayuno")) chips.menu = "Desayunos";
  else if (lower.includes("onces") || lower.includes("merienda")) chips.menu = "Onces";

  if (lower.includes("llevar") || lower.includes("domicilio")) chips.modalidad = "Para llevar";
  else if (lower.includes("sitio") || lower.includes("comer ahi") || lower.includes("allá")) chips.modalidad = "En sitio";

  return chips;
}

export const IA_CHIP_DEFS: { key: keyof IaChips; label: string; opts: string[] }[] = [
  { key: "cocina", label: "🍽️ Cocina", opts: ["Criolla", "Italiana", "Vegetariana", "Vegana", "Oriental", "Árabe"] },
  { key: "presupuesto", label: "💰 Presupuesto", opts: ["$ Menos de $15k", "$$ $15k–$30k", "$$$ Más de $30k"] },
  { key: "promo", label: "🔥 Promo", opts: ["Happy hour", "Hora valle", "Anti-desperdicio", "2x1"] },
  { key: "menu", label: "🕐 Menú", opts: ["Almuerzo corriente", "Ejecutivo", "Desayunos", "Onces"] },
  { key: "modalidad", label: "📦 Modalidad", opts: ["En sitio", "Para llevar"] },
];
