export interface AdminAnfitrion {
  id: string;
  nombre: string;
  tipo: string;
  zona: string;
  subdominio: string;
  plan: "gratuito" | "basico" | "estandar" | "pro";
  estado: "activo" | "moroso" | "suspension" | "trial";
  registro: string;
  ventasMes: number;
  comisionMes: number;
  promosActivas: number;
  sanciones: { fecha: string; tipo: string; detalle: string }[];
  trialHasta?: string;
}

export const ADMIN_ANFITRIONES: AdminAnfitrion[] = [
  { id: "1", nombre: "La Cocina de Doña Rosa", tipo: "Cocina en casa", zona: "Chapinero", subdominio: "donarosa", plan: "estandar", estado: "activo", registro: "2025-03-12", ventasMes: 3_240_000, comisionMes: 162_000, promosActivas: 2, sanciones: [] },
  { id: "2", nombre: "El Rincón Paisa", tipo: "Restaurante", zona: "Carrera 13", subdominio: "rinconpaisa", plan: "pro", estado: "activo", registro: "2025-02-04", ventasMes: 8_910_000, comisionMes: 356_400, promosActivas: 4, sanciones: [] },
  { id: "3", nombre: "Arepa & Co", tipo: "Food truck", zona: "Park Way", subdominio: "arepaco", plan: "basico", estado: "trial", registro: "2025-05-18", ventasMes: 890_000, comisionMes: 62_300, promosActivas: 1, sanciones: [], trialHasta: "2025-07-18" },
  { id: "4", nombre: "Café Lourdes", tipo: "Cafetería", zona: "Calle 63", subdominio: "cafelourdes", plan: "estandar", estado: "moroso", registro: "2025-01-22", ventasMes: 0, comisionMes: 0, promosActivas: 0, sanciones: [{ fecha: "2025-05-10", tipo: "advertencia", detalle: "8 días sin pago de mensualidad." }] },
  { id: "5", nombre: "Sazón Chapineruno", tipo: "Cocina oculta", zona: "Calle 71", subdominio: "sazonchapi", plan: "pro", estado: "activo", registro: "2024-11-30", ventasMes: 5_760_000, comisionMes: 230_400, promosActivas: 3, sanciones: [] },
  { id: "6", nombre: "Pizzería Nápoles", tipo: "Restaurante", zona: "Carrera 13", subdominio: "napoles", plan: "basico", estado: "suspension", registro: "2025-01-08", ventasMes: 0, comisionMes: 0, promosActivas: 0, sanciones: [
    { fecha: "2025-04-02", tipo: "advertencia", detalle: "Primer reporte de bypass (cobro fuera de la app)." },
    { fecha: "2025-05-14", tipo: "suspension", detalle: "Segundo reporte de bypass — suspendido 1 mes." },
  ] },
  { id: "7", nombre: "Heladería Frost", tipo: "Heladería / Juguería", zona: "Zona G", subdominio: "frost", plan: "gratuito", estado: "activo", registro: "2025-06-02", ventasMes: 410_000, comisionMes: 0, promosActivas: 1, sanciones: [] },
  { id: "8", nombre: "Mercado Central", tipo: "Plaza de mercado", zona: "Chapinero Alto", subdominio: "mercadocentral", plan: "estandar", estado: "activo", registro: "2025-02-19", ventasMes: 2_180_000, comisionMes: 109_000, promosActivas: 2, sanciones: [] },
  { id: "9", nombre: "Cigarrería El Faro", tipo: "Cigarrería", zona: "NQS", subdominio: "elfaro", plan: "gratuito", estado: "trial", registro: "2025-06-10", ventasMes: 180_000, comisionMes: 0, promosActivas: 1, sanciones: [], trialHasta: "2025-08-10" },
  { id: "10", nombre: "Bandeja & Sabor", tipo: "Restaurante", zona: "Zona G", subdominio: "bandejaysabor", plan: "pro", estado: "activo", registro: "2024-12-15", ventasMes: 6_320_000, comisionMes: 252_800, promosActivas: 3, sanciones: [] },
];

export interface AdminComensal {
  id: string;
  nombre: string;
  email: string;
  tipo: "premium" | "gratis";
  registro: string;
  comprasMes: number;
  gastoMes: number;
  racha: number;
  comodinUsado: boolean;
  ultimoAcceso: string;
  favoritos: string[];
}

export const ADMIN_COMENSALES: AdminComensal[] = [
  { id: "1", nombre: "Camila Rojas", email: "camila.rojas@mail.com", tipo: "premium", registro: "2025-02-01", comprasMes: 14, gastoMes: 268_000, racha: 4, comodinUsado: false, ultimoAcceso: "hace 2 horas", favoritos: ["La Cocina de Doña Rosa", "El Rincón Paisa"] },
  { id: "2", nombre: "Julián Torres", email: "julian.torres@mail.com", tipo: "gratis", registro: "2025-04-11", comprasMes: 3, gastoMes: 54_000, racha: 2, comodinUsado: true, ultimoAcceso: "hace 1 día", favoritos: ["Sazón Chapineruno"] },
  { id: "3", nombre: "Valentina Gómez", email: "valentina.gomez@mail.com", tipo: "premium", registro: "2025-01-15", comprasMes: 21, gastoMes: 412_000, racha: 4, comodinUsado: false, ultimoAcceso: "hace 30 min", favoritos: ["El Rincón Paisa", "Bandeja & Sabor", "Café Lourdes"] },
  { id: "4", nombre: "Andrés Peña", email: "andres.pena@mail.com", tipo: "gratis", registro: "2025-05-30", comprasMes: 1, gastoMes: 18_000, racha: 0, comodinUsado: false, ultimoAcceso: "hace 9 días", favoritos: [] },
  { id: "5", nombre: "Laura Méndez", email: "laura.mendez@mail.com", tipo: "premium", registro: "2025-03-22", comprasMes: 9, gastoMes: 176_000, racha: 3, comodinUsado: false, ultimoAcceso: "hace 5 horas", favoritos: ["Arepa & Co"] },
  { id: "6", nombre: "Diego Salazar", email: "diego.salazar@mail.com", tipo: "gratis", registro: "2025-02-28", comprasMes: 6, gastoMes: 98_000, racha: 1, comodinUsado: false, ultimoAcceso: "hace 3 días", favoritos: ["Heladería Frost"] },
  { id: "7", nombre: "Sofía Castro", email: "sofia.castro@mail.com", tipo: "premium", registro: "2025-01-08", comprasMes: 17, gastoMes: 305_000, racha: 4, comodinUsado: true, ultimoAcceso: "hace 1 hora", favoritos: ["Mercado Central", "La Cocina de Doña Rosa"] },
  { id: "8", nombre: "Mateo Herrera", email: "mateo.herrera@mail.com", tipo: "gratis", registro: "2025-06-05", comprasMes: 2, gastoMes: 31_000, racha: 1, comodinUsado: false, ultimoAcceso: "hace 4 días", favoritos: [] },
];

export interface AdminEvaluacion {
  id: string;
  autor: string;
  lugar: string;
  fecha: string;
  estrellas: number;
  tipo: "verificada" | "organica";
  estado: "publicada" | "pendiente" | "oculta" | "reportada";
  texto: string;
}

export const ADMIN_EVALUACIONES: AdminEvaluacion[] = [
  { id: "1", autor: "Camila Rojas", lugar: "La Cocina de Doña Rosa", fecha: "2025-06-18", estrellas: 5, tipo: "verificada", estado: "publicada", texto: "Excelente sazón, la bandeja paisa vale cada peso." },
  { id: "2", autor: "Julián Torres", lugar: "Pizzería Nápoles", fecha: "2025-06-17", estrellas: 1, tipo: "verificada", estado: "reportada", texto: "Me cobraron aparte del precio de la app, no respetaron la promo." },
  { id: "3", autor: "Valentina Gómez", lugar: "El Rincón Paisa", fecha: "2025-06-17", estrellas: 5, tipo: "verificada", estado: "publicada", texto: "El mejor 2x1 de la zona, siempre vuelvo." },
  { id: "4", autor: "Anónimo", lugar: "Sazón Chapineruno", fecha: "2025-06-16", estrellas: 4, tipo: "organica", estado: "pendiente", texto: "Buena comida, tardaron un poco en confirmar el QR." },
  { id: "5", autor: "Andrés Peña", lugar: "Café Lourdes", fecha: "2025-06-15", estrellas: 2, tipo: "verificada", estado: "publicada", texto: "Local cerrado antes de la hora anunciada en la app." },
  { id: "6", autor: "Laura Méndez", lugar: "Arepa & Co", fecha: "2025-06-14", estrellas: 5, tipo: "verificada", estado: "publicada", texto: "Rapidísimo y económico, ideal para el almuerzo." },
  { id: "7", autor: "Diego Salazar", lugar: "Heladería Frost", fecha: "2025-06-13", estrellas: 3, tipo: "organica", estado: "oculta", texto: "Reseña duplicada del mismo usuario, ocultada por moderación." },
  { id: "8", autor: "Sofía Castro", lugar: "Mercado Central", fecha: "2025-06-12", estrellas: 5, tipo: "verificada", estado: "publicada", texto: "Variedad enorme y precios justos." },
];

export interface AdminContenido {
  id: string;
  tipo: "foto" | "menu" | "perfil";
  anfitrion: string;
  desc: string;
  fecha: string;
  estado: "pendiente" | "aprobado" | "rechazado" | "reportado";
  reportado: boolean;
}

export const ADMIN_CONTENIDO: AdminContenido[] = [
  { id: "1", tipo: "foto", anfitrion: "La Cocina de Doña Rosa", desc: "Foto de bandeja paisa", fecha: "2025-06-18", estado: "pendiente", reportado: false },
  { id: "2", tipo: "menu", anfitrion: "El Rincón Paisa", desc: "Actualización de carta de almuerzos", fecha: "2025-06-17", estado: "aprobado", reportado: false },
  { id: "3", tipo: "perfil", anfitrion: "Pizzería Nápoles", desc: "Cambio de descripción del negocio", fecha: "2025-06-17", estado: "reportado", reportado: true },
  { id: "4", tipo: "foto", anfitrion: "Arepa & Co", desc: "Foto del carrito en Park Way", fecha: "2025-06-16", estado: "pendiente", reportado: false },
  { id: "5", tipo: "foto", anfitrion: "Sazón Chapineruno", desc: "Foto de sancocho de gallina", fecha: "2025-06-15", estado: "aprobado", reportado: false },
  { id: "6", tipo: "menu", anfitrion: "Café Lourdes", desc: "Nueva sección de postres", fecha: "2025-06-14", estado: "rechazado", reportado: false },
  { id: "7", tipo: "foto", anfitrion: "Heladería Frost", desc: "Foto del local", fecha: "2025-06-13", estado: "pendiente", reportado: false },
];

export const ADMIN_PICKS_EDITORIALES = [
  { id: "1", establecimiento: "La Cocina de Doña Rosa", emoji: "🍲", caption: "El secreto mejor guardado de Chapinero." },
  { id: "2", establecimiento: "El Rincón Paisa", emoji: "🥩", caption: "2x1 que sí vale la pena madrugar." },
  { id: "3", establecimiento: "Sazón Chapineruno", emoji: "🍛", caption: "Cocina oculta con fama de barrio." },
];

export interface AdminPlan {
  id: "gratuito" | "basico" | "estandar" | "pro";
  nombre: string;
  precioMes: number;
  comisionPct: number;
  destacado: boolean;
  color: string;
  features: { texto: string; ok: boolean }[];
}

export const ADMIN_PLANES: AdminPlan[] = [
  {
    id: "gratuito", nombre: "Gratuito", precioMes: 0, comisionPct: 8, destacado: false, color: "#166534",
    features: [
      { texto: "1 promo simultánea", ok: true },
      { texto: "3 fotos de platos", ok: true },
      { texto: "Destacado en búsquedas", ok: false },
      { texto: "Analytics", ok: false },
    ],
  },
  {
    id: "basico", nombre: "Básico", precioMes: 39_900, comisionPct: 7, destacado: false, color: "#374151",
    features: [
      { texto: "2 promos simultáneas", ok: true },
      { texto: "8 fotos de platos", ok: true },
      { texto: "Destacado en búsquedas", ok: false },
      { texto: "Analytics", ok: false },
    ],
  },
  {
    id: "estandar", nombre: "Estándar", precioMes: 69_900, comisionPct: 5, destacado: true, color: "#1E40AF",
    features: [
      { texto: "5 promos simultáneas", ok: true },
      { texto: "Fotos ilimitadas", ok: true },
      { texto: "Destacado en búsquedas", ok: true },
      { texto: "Analytics", ok: false },
    ],
  },
  {
    id: "pro", nombre: "Pro", precioMes: 129_900, comisionPct: 4, destacado: false, color: "#92400E",
    features: [
      { texto: "Promos ilimitadas", ok: true },
      { texto: "Fotos ilimitadas", ok: true },
      { texto: "Destacado en búsquedas", ok: true },
      { texto: "Analytics Pro", ok: true },
    ],
  },
];

export const ADMIN_MULTISEDE = [
  { n: "2 establecimientos", off: 10 },
  { n: "3 establecimientos", off: 15 },
  { n: "4 establecimientos", off: 20 },
  { n: "5 o más", off: 25 },
];

export interface AdminTransaccion {
  id: string;
  fechaHora: string;
  desc: string;
  tipo: "comision" | "premium" | "transferencia" | "mensualidad";
  contraparte: string;
  venta: number;
  comision: number;
  transferido: number;
  estado: "completado" | "pendiente" | "fallido";
}

export const ADMIN_TRANSACCIONES: AdminTransaccion[] = [
  { id: "1", fechaHora: "18 jun · 12:42", desc: "Almuerzo ejecutivo", tipo: "comision", contraparte: "La Cocina de Doña Rosa", venta: 18_000, comision: 900, transferido: 17_100, estado: "completado" },
  { id: "2", fechaHora: "18 jun · 11:20", desc: "Suscripción Premium mensual", tipo: "premium", contraparte: "Camila Rojas", venta: 9_900, comision: 9_900, transferido: 0, estado: "completado" },
  { id: "3", fechaHora: "18 jun · 10:05", desc: "2x1 pizza margarita", tipo: "comision", contraparte: "El Rincón Paisa", venta: 32_000, comision: 1_280, transferido: 30_720, estado: "completado" },
  { id: "4", fechaHora: "17 jun · 20:15", desc: "Transferencia diaria automática", tipo: "transferencia", contraparte: "Sazón Chapineruno", venta: 0, comision: 0, transferido: 412_500, estado: "completado" },
  { id: "5", fechaHora: "17 jun · 19:02", desc: "Menú sorpresa anti-desperdicio", tipo: "comision", contraparte: "Bandeja & Sabor", venta: 14_000, comision: 560, transferido: 0, estado: "pendiente" },
  { id: "6", fechaHora: "17 jun · 15:40", desc: "Suscripción Premium mensual", tipo: "premium", contraparte: "Valentina Gómez", venta: 9_900, comision: 9_900, transferido: 0, estado: "fallido" },
  { id: "7", fechaHora: "17 jun · 09:11", desc: "Mensualidad plan Pro", tipo: "mensualidad", contraparte: "El Rincón Paisa", venta: 129_900, comision: 129_900, transferido: 0, estado: "pendiente" },
];

export const ADMIN_INGRESOS_SEMANA = [
  { semana: "Sem 1", comisiones: 1_240_000, premium: 680_000, mensualidades: 0 },
  { semana: "Sem 2", comisiones: 1_580_000, premium: 720_000, mensualidades: 0 },
  { semana: "Sem 3", comisiones: 1_910_000, premium: 810_000, mensualidades: 0 },
  { semana: "Sem 4", comisiones: 2_070_000, premium: 690_000, mensualidades: 0, enCurso: true },
];

export interface AdminZona {
  id: string;
  nombre: string;
  estado: "activa" | "onboarding" | "planeacion" | "futura";
  activacion: string;
  equipo: string[];
  anfitriones: number;
  meta: number;
  comensales: number;
  ingresos: number;
  rating: number;
  busquedasSinResultado: number;
  espera: number;
  listaEspera: string[];
  criterios: { ok: boolean; label: string; val: string }[];
}

export const ADMIN_ZONAS: AdminZona[] = [
  {
    id: "chapinero", nombre: "Chapinero", estado: "activa", activacion: "Ene 2025", equipo: ["AD", "JC"],
    anfitriones: 62, meta: 60, comensales: 2_140, ingresos: 4_820_000, rating: 4.4, busquedasSinResultado: 210, espera: 0, listaEspera: [],
    criterios: [
      { ok: true, label: "Anfitriones mínimos", val: "60" },
      { ok: true, label: "Comensales registrados", val: "1.000" },
      { ok: true, label: "Cobertura de zonas", val: "80%" },
    ],
  },
  {
    id: "usaquen", nombre: "Usaquén", estado: "onboarding", activacion: "Jul 2025 (estimado)", equipo: ["JC"],
    anfitriones: 24, meta: 60, comensales: 380, ingresos: 610_000, rating: 4.1, busquedasSinResultado: 940, espera: 156, listaEspera: ["Asadero El Llano", "Wok Usaquén", "Panadería Trigo Real"],
    criterios: [
      { ok: true, label: "Anfitriones mínimos", val: "24 / 60" },
      { ok: false, label: "Comensales registrados", val: "380 / 1.000" },
      { ok: false, label: "Cobertura de zonas", val: "40%" },
    ],
  },
  {
    id: "kennedy", nombre: "Kennedy", estado: "planeacion", activacion: "Sin fecha", equipo: [],
    anfitriones: 0, meta: 60, comensales: 0, ingresos: 0, rating: 0, busquedasSinResultado: 1_480, espera: 89, listaEspera: ["Comidas Rápidas Don Willy"],
    criterios: [
      { ok: false, label: "Anfitriones mínimos", val: "0 / 60" },
      { ok: false, label: "Comensales registrados", val: "0 / 1.000" },
      { ok: false, label: "Cobertura de zonas", val: "0%" },
    ],
  },
  {
    id: "suba", nombre: "Suba", estado: "futura", activacion: "Sin fecha", equipo: [],
    anfitriones: 0, meta: 60, comensales: 0, ingresos: 0, rating: 0, busquedasSinResultado: 1_217, espera: 39, listaEspera: [],
    criterios: [
      { ok: false, label: "Anfitriones mínimos", val: "0 / 60" },
      { ok: false, label: "Comensales registrados", val: "0 / 1.000" },
      { ok: false, label: "Cobertura de zonas", val: "0%" },
    ],
  },
];

export const ADMIN_USUARIOS = [
  { id: "1", nombre: "Admin Principal", email: "admin@hungry.app", rol: "Super Admin" },
  { id: "2", nombre: "Juan Carlos", email: "jc@hungry.app", rol: "Admin" },
  { id: "3", nombre: "Soporte Hungry", email: "soporte@hungry.app", rol: "Soporte" },
  { id: "4", nombre: "Equipo Onboarding", email: "onboarding@hungry.app", rol: "Onboarding" },
];

export const ADMIN_INTEGRACIONES = [
  { nombre: "Wompi", desc: "Pasarela de pagos", estado: "pendiente" as const },
  { nombre: "Mapbox", desc: "Mapas y geolocalización", estado: "conectado" as const },
  { nombre: "Claude API", desc: "Búsqueda con IA y generación de contenido", estado: "conectado" as const },
  { nombre: "WhatsApp Business API", desc: "Notificaciones y avisos del día", estado: "pendiente" as const },
  { nombre: "PostHog", desc: "Analítica de comportamiento", estado: "pendiente" as const },
  { nombre: "CyberSource", desc: "Verificación antifraude", estado: "error" as const },
  { nombre: "Cloudinary", desc: "Almacenamiento de fotos", estado: "pendiente" as const },
  { nombre: "Resend", desc: "Correos transaccionales", estado: "conectado" as const },
];

export const ADMIN_LOG_CAMBIOS = [
  { hora: "hace 2 horas", usuario: "Tú", texto: "cambió la comisión del plan Pro de 5% a 4%." },
  { hora: "hace 5 horas", usuario: "JC", texto: "activó la zona Usaquén para onboarding." },
  { hora: "ayer", usuario: "Tú", texto: "suspendió a Pizzería Nápoles por reincidencia de bypass." },
  { hora: "hace 2 días", usuario: "Soporte Hungry", texto: "aprobó 8 fotos de menú pendientes." },
  { hora: "hace 3 días", usuario: "Tú", texto: "invitó a Equipo Onboarding como nuevo usuario admin." },
  { hora: "hace 5 días", usuario: "JC", texto: "editó el precio de Premium comensal de $8.900 a $9.900." },
  { hora: "hace 1 semana", usuario: "Tú", texto: "activó modo mantenimiento por 20 minutos." },
];

export const ADMIN_FUNNEL = [
  { paso: "Abre la app", count: 18_420, pct: 100 },
  { paso: "Hace una búsqueda", count: 14_180, pct: 77 },
  { paso: "Ve un perfil", count: 9_860, pct: 54 },
  { paso: "Hace clic en promo", count: 5_240, pct: 28 },
  { paso: "Inicia pago", count: 2_910, pct: 16 },
  { paso: "Completa compra", count: 1_680, pct: 9 },
];

export const ADMIN_FEATURES_USO = [
  { nombre: "Búsqueda con IA", desc: "Interpreta lenguaje natural", pct: 68 },
  { nombre: "Ver establecimiento", desc: "Perfil de negocio", pct: 61 },
  { nombre: "Ver promos", desc: "Listado de descuentos", pct: 54 },
  { nombre: "Filtros", desc: "Cocina, precio, modalidad", pct: 47 },
  { nombre: "Afinidad Premium", desc: "Recomendaciones personalizadas", pct: 22 },
  { nombre: "Favoritos", desc: "Guardar establecimientos", pct: 38 },
  { nombre: "Alertas anticipadas", desc: "Notificación de nuevas promos", pct: 19 },
];

export const ADMIN_BUSQUEDAS_FRECUENTES = [
  { query: "promos cerca de mí", veces: 842 },
  { query: "2x1 almuerzo", veces: 610 },
  { query: "comida vegetariana barata", veces: 495 },
  { query: "sushi con descuento", veces: 388 },
  { query: "algo rápido para llevar", veces: 351 },
  { query: "cena romántica económica", veces: 274 },
  { query: "desayuno cerca de la oficina", veces: 219 },
  { query: "postres", veces: 168 },
];

export const ADMIN_DISPOSITIVOS = [
  { nombre: "Android", pct: 58 },
  { nombre: "iOS", pct: 31 },
  { nombre: "Desktop", pct: 8 },
  { nombre: "Tablet", pct: 3 },
];

export const ADMIN_RUTAS = [
  { ruta: "Home → Búsqueda", pct: 34 },
  { ruta: "Home → Perfil establecimiento", pct: 27 },
  { ruta: "Búsqueda → Perfil establecimiento", pct: 21 },
  { ruta: "Perfil → Pago", pct: 12 },
  { ruta: "Favoritos → Perfil establecimiento", pct: 6 },
];

export const ADMIN_ABANDONO = [
  { label: "Flujo de pago", pct: 67 },
  { label: "Sin resultados de búsqueda", pct: 54 },
  { label: "Registro obligatorio", pct: 41 },
  { label: "Carga lenta", pct: 23 },
];

export const ADMIN_HEATMAP_HORAS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map((h, i) => ({
  hora: h,
  pct: [8, 12, 18, 22, 35, 48, 72, 65, 40, 32, 28, 38, 58, 82, 95, 88, 60, 30][i],
}));
