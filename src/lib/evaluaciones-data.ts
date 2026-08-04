export interface EvalPendiente {
  id: string;
  emoji: string;
  nombre: string;
  lugar: string;
  nuevo?: boolean;
  opciones: string[];
}

export const EVAL_PENDIENTES: EvalPendiente[] = [
  {
    id: "p1",
    emoji: "🍲",
    nombre: "Almuerzo ejecutivo",
    lugar: "La Cocina de Doña Rosa · Hoy 1:36pm",
    nuevo: true,
    opciones: ["Buena porción", "Muy sabroso", "Servicio rápido", "Buen precio", "Fácil de llegar", "Ambiente agradable"],
  },
  {
    id: "p2",
    emoji: "🥘",
    nombre: "Menú del día",
    lugar: "Sazón Chapineruno · Ayer",
    opciones: ["Buena porción", "Muy sabroso", "Servicio rápido", "Buen precio"],
  },
];

export const EVAL_PUBLICADAS = [
  {
    mes: "Mayo 2025",
    items: [
      {
        emoji: "🍗",
        lugar: "El Rincón Paisa",
        plato: "Pollo asado + papa",
        estrellas: 5,
        fecha: "Hace 5 días",
        texto: "Excelente como siempre. El pollo en su punto y las papas criollas perfectas. El precio en hungry. es mucho mejor que ir directo.",
        tags: ["Buena porción", "Muy sabroso", "Buen precio"],
      },
      {
        emoji: "🥢",
        lugar: "Wok & Roll",
        plato: "Happy hour wok",
        estrellas: 5,
        fecha: "Hace 8 días",
        texto: "El mejor wok de Chapinero. La promo de happy hour es una joya — pagué $19.000 por algo que vale $25.000. Definitivamente vuelvo.",
        tags: ["Muy sabroso", "Servicio rápido"],
      },
    ],
  },
  {
    mes: "Abril 2025",
    items: [
      {
        emoji: "🍲",
        lugar: "La Cocina de Doña Rosa",
        plato: "Bandeja paisa",
        estrellas: 5,
        fecha: "30 Abr",
        texto: "La mejor bandeja de Chapinero. Casera, abundante y precio increíble. El QR funcionó perfecto al llegar.",
        tags: ["Buena porción", "Muy sabroso", "Buen precio"],
      },
    ],
  },
];
