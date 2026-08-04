import type { FiltrosBusqueda } from "@/lib/queries-client";

export const SUGERENCIAS = [
  { icon: "🔥", text: "Promos activas ahora cerca de mí" },
  { icon: "🍲", text: "Almuerzo corriente barato" },
  { icon: "⏰", text: "Hora valle — descuentos ahora" },
  { icon: "🌿", text: "Comida vegetariana cerca" },
  { icon: "🍕", text: "Pizza italiana" },
  { icon: "🎉", text: "Happy hour hoy" },
];

export const FILTRO_OPCIONES: Record<string, { label: string; opts: string[] }> = {
  cocina: {
    label: "Tipo de cocina",
    opts: ["Criolla", "Oriental", "Vegetariana", "Vegana", "Italiana", "Casera"],
  },
  tipoPromo: {
    label: "Promoción",
    opts: ["Happy hour", "Hora valle", "Anti-desperdicio", "2x1", "Onces", "Descuento libre"],
  },
  presupuesto: {
    label: "Presupuesto",
    opts: ["$ Menos de $15k", "$$ $15k–$30k", "$$$ Sin límite"],
  },
  modalidad: {
    label: "Modalidad",
    opts: ["En sitio", "Para llevar", "Domicilio"],
  },
};

const PROMO_TIPO_ENUM: Record<string, string> = {
  "Happy hour": "happy_hour",
  "Hora valle": "hora_valle",
  "Anti-desperdicio": "anti_desperdicio",
  "2x1": "2x1",
  Onces: "onces",
  "Descuento libre": "libre",
};

const PRESUPUESTO_MAX: Record<string, number | null> = {
  "$ Menos de $15k": 15000,
  "$$ $15k–$30k": 30000,
  "$$$ Sin límite": null,
};

const COCINAS_CONOCIDAS = ["Criolla", "Oriental", "Vegetariana", "Vegana", "Italiana", "Casera"];

export interface IaChips {
  cocina: string | null;
  tipoPromo: string | null;
  presupuesto: string | null;
  modalidad: string | null;
}

export const IA_CHIP_VACIO: IaChips = { cocina: null, tipoPromo: null, presupuesto: null, modalidad: null };

export function interpretarIA(valor: string): IaChips {
  const lower = valor.toLowerCase();
  const chips: IaChips = { ...IA_CHIP_VACIO };

  if (lower.includes("vegetar") || lower.includes("vegan")) chips.cocina = "Vegetariana";
  else if (lower.includes("criolla") || lower.includes("bandeja") || lower.includes("casera") || lower.includes("corriente")) chips.cocina = "Criolla";
  else if (lower.includes("oriental") || lower.includes("wok") || lower.includes("ramen")) chips.cocina = "Oriental";
  else if (lower.includes("pizza") || lower.includes("italian")) chips.cocina = "Italiana";

  if (lower.includes("happy") || lower.includes("oferta") || lower.includes("descuento")) chips.tipoPromo = "Happy hour";
  else if (lower.includes("valle")) chips.tipoPromo = "Hora valle";
  else if (lower.includes("anti") || lower.includes("desperdicio") || lower.includes("cierre")) chips.tipoPromo = "Anti-desperdicio";
  else if (lower.includes("onces") || lower.includes("merienda")) chips.tipoPromo = "Onces";

  if (lower.includes("barato") || lower.includes("economico") || lower.includes("económico") || lower.includes("poco")) chips.presupuesto = "$ Menos de $15k";

  if (lower.includes("llevar") || lower.includes("domicilio")) chips.modalidad = "Para llevar";
  else if (lower.includes("sitio") || lower.includes("allá") || lower.includes("comer ahi")) chips.modalidad = "En sitio";

  return chips;
}

export const IA_CHIP_DEFS: { key: keyof IaChips; label: string; opts: string[] }[] = [
  { key: "cocina", label: "🍽️ Cocina", opts: COCINAS_CONOCIDAS },
  { key: "tipoPromo", label: "🔥 Promo", opts: ["Happy hour", "Hora valle", "Anti-desperdicio", "Onces"] },
  { key: "presupuesto", label: "💰 Presupuesto", opts: ["$ Menos de $15k", "$$ $15k–$30k"] },
  { key: "modalidad", label: "📦 Modalidad", opts: ["En sitio", "Para llevar"] },
];

export function chipsToFiltros(chips: IaChips): FiltrosBusqueda {
  return {
    cocina: chips.cocina,
    tipoPromo: chips.tipoPromo ? PROMO_TIPO_ENUM[chips.tipoPromo] : null,
    modalidad: chips.modalidad,
    presupuestoMax: chips.presupuesto ? PRESUPUESTO_MAX[chips.presupuesto] : null,
  };
}

export function filtrosManualesToFiltros(activos: Record<string, string>): FiltrosBusqueda {
  return {
    cocina: activos.cocina ?? null,
    tipoPromo: activos.tipoPromo ? PROMO_TIPO_ENUM[activos.tipoPromo] : null,
    modalidad: activos.modalidad ?? null,
    presupuestoMax: activos.presupuesto ? PRESUPUESTO_MAX[activos.presupuesto] : null,
  };
}
