import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { TIPO_LABEL } from "@/lib/labels";

export const getAdminUser = cache(async (userId: string) => {
  const supabase = await createClient();
  const { data } = await supabase.from("comensales").select("es_admin, nombre").eq("id", userId).maybeSingle();
  if (!data?.es_admin) return null;
  return { nombre: data.nombre ?? "Admin" };
});

// ── Dashboard ──────────────────────────────────────────────────

export interface KpisDashboard {
  anfitrionesActivos: number;
  anfitrionesSuspendidos: number;
  comensalesRegistrados: number;
  comensalesPremium: number;
  comisionesAcumuladas: number;
  porPlan: Record<string, number>;
  porZona: { nombre: string; count: number }[];
  ventasHoy: number;
  comisionesHoy: number;
}

export const getKpisDashboard = cache(async (): Promise<KpisDashboard> => {
  const supabase = await createClient();
  const hoyInicio = new Date();
  hoyInicio.setHours(0, 0, 0, 0);

  const [{ data: establecimientos }, { data: comensales }, { data: hoy }, { data: acumuladas }] = await Promise.all([
    supabase.from("establecimientos").select("plan_id, activo, zona_id, zonas(nombre)"),
    supabase.from("comensales").select("premium").eq("es_admin", false),
    supabase.from("transacciones").select("precio_pagado, comision_hungry, estado").gte("created_at", hoyInicio.toISOString()),
    supabase.from("transacciones").select("comision_hungry").eq("estado", "confirmada"),
  ]);

  const activos = (establecimientos ?? []).filter((e) => e.activo);
  const porPlan: Record<string, number> = { gratuito: 0, basico: 0, estandar: 0, pro: 0 };
  for (const e of activos) porPlan[e.plan_id] = (porPlan[e.plan_id] ?? 0) + 1;

  const zonaCounts = new Map<string, number>();
  for (const e of activos) {
    const nombre = (e.zonas as { nombre: string } | null)?.nombre ?? "Sin zona";
    zonaCounts.set(nombre, (zonaCounts.get(nombre) ?? 0) + 1);
  }

  const confirmadasHoy = (hoy ?? []).filter((t) => t.estado === "confirmada");

  return {
    anfitrionesActivos: activos.length,
    anfitrionesSuspendidos: (establecimientos ?? []).filter((e) => !e.activo).length,
    comensalesRegistrados: (comensales ?? []).length,
    comensalesPremium: (comensales ?? []).filter((c) => c.premium).length,
    comisionesAcumuladas: (acumuladas ?? []).reduce((s, t) => s + t.comision_hungry, 0),
    porPlan,
    porZona: Array.from(zonaCounts.entries()).map(([nombre, count]) => ({ nombre, count })).sort((a, b) => b.count - a.count),
    ventasHoy: confirmadasHoy.reduce((s, t) => s + t.precio_pagado, 0),
    comisionesHoy: confirmadasHoy.reduce((s, t) => s + t.comision_hungry, 0),
  };
});

// ── Anfitriones ────────────────────────────────────────────────

export interface AdminAnfitrion {
  id: string;
  nombre: string;
  tipo: string;
  zona: string;
  subdominio: string | null;
  plan: string;
  activo: boolean;
  registro: string;
  ventasMes: number;
  comisionMes: number;
  promosActivas: number;
  sanciones: { fecha: string; tipo: string; detalle: string }[];
  trialHasta: string | null;
}

export const getAnfitriones = cache(async (): Promise<AdminAnfitrion[]> => {
  const supabase = await createClient();
  const inicioMes = new Date();
  inicioMes.setDate(1);
  inicioMes.setHours(0, 0, 0, 0);

  const { data: establecimientos } = await supabase
    .from("establecimientos")
    .select("id, nombre, tipo, subdominio, plan_id, activo, created_at, trial_inicio, zonas(nombre)")
    .order("created_at", { ascending: false });

  if (!establecimientos) return [];

  const ids = establecimientos.map((e) => e.id);
  const [{ data: transacciones }, { data: promos }, { data: sanciones }] = await Promise.all([
    supabase.from("transacciones").select("establecimiento_id, precio_pagado, comision_hungry, estado, created_at").in("establecimiento_id", ids).gte("created_at", inicioMes.toISOString()),
    supabase.from("promos").select("establecimiento_id").in("establecimiento_id", ids).eq("activa", true),
    supabase.from("sanciones").select("establecimiento_id, tipo, motivo, created_at").in("establecimiento_id", ids).order("created_at"),
  ]);

  return establecimientos.map((e) => {
    const tx = (transacciones ?? []).filter((t) => t.establecimiento_id === e.id && t.estado === "confirmada");
    return {
      id: e.id,
      nombre: e.nombre,
      tipo: TIPO_LABEL[e.tipo] ?? e.tipo,
      zona: (e.zonas as { nombre: string } | null)?.nombre ?? "Sin zona",
      subdominio: e.subdominio,
      plan: e.plan_id,
      activo: e.activo,
      registro: e.created_at.slice(0, 10),
      ventasMes: tx.reduce((s, t) => s + t.precio_pagado, 0),
      comisionMes: tx.reduce((s, t) => s + t.comision_hungry, 0),
      promosActivas: (promos ?? []).filter((p) => p.establecimiento_id === e.id).length,
      sanciones: (sanciones ?? []).filter((s) => s.establecimiento_id === e.id).map((s) => ({ fecha: s.created_at.slice(0, 10), tipo: s.tipo, detalle: s.motivo })),
      trialHasta: e.trial_inicio,
    };
  });
});

// ── Comensales ─────────────────────────────────────────────────

export interface AdminComensal {
  id: string;
  nombre: string;
  email: string;
  premium: boolean;
  registro: string;
  comprasMes: number;
  gastoMes: number;
  racha: number;
  comodinUsado: boolean;
  favoritos: string[];
}

export const getComensalesAdmin = cache(async (): Promise<AdminComensal[]> => {
  const supabase = await createClient();
  const inicioMes = new Date();
  inicioMes.setDate(1);
  inicioMes.setHours(0, 0, 0, 0);

  const { data: comensales } = await supabase
    .from("comensales")
    .select("id, nombre, email, premium, created_at, racha_semanas, racha_comodin_usado_mes")
    .eq("es_admin", false)
    .order("created_at", { ascending: false });

  if (!comensales) return [];

  const ids = comensales.map((c) => c.id);
  const mesActual = new Date().toISOString().slice(0, 7);

  const [{ data: transacciones }, { data: favoritos }] = await Promise.all([
    supabase.from("transacciones").select("comensal_id, precio_pagado, estado, created_at").in("comensal_id", ids).gte("created_at", inicioMes.toISOString()),
    supabase.from("favoritos").select("comensal_id, establecimientos(nombre)").in("comensal_id", ids),
  ]);

  return comensales.map((c) => {
    const tx = (transacciones ?? []).filter((t) => t.comensal_id === c.id && t.estado === "confirmada");
    return {
      id: c.id,
      nombre: c.nombre ?? "Sin nombre",
      email: c.email ?? "",
      premium: c.premium,
      registro: c.created_at.slice(0, 10),
      comprasMes: tx.length,
      gastoMes: tx.reduce((s, t) => s + t.precio_pagado, 0),
      racha: c.racha_semanas,
      comodinUsado: c.racha_comodin_usado_mes === mesActual,
      favoritos: (favoritos ?? []).filter((f) => f.comensal_id === c.id).map((f) => (f.establecimientos as { nombre: string } | null)?.nombre ?? "").filter(Boolean),
    };
  });
});

// ── Evaluaciones ───────────────────────────────────────────────

export interface AdminEvaluacion {
  id: string;
  autor: string;
  lugar: string;
  fecha: string;
  estrellas: number;
  verificada: boolean;
  estado: "pendiente" | "publicada" | "oculta" | "reportada";
  texto: string;
  establecimientoId: string;
}

export const getEvaluacionesAdmin = cache(async (): Promise<AdminEvaluacion[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("evaluaciones")
    .select("id, estrellas, comentario, compra_verificada, estado, created_at, establecimiento_id, comensales(nombre), establecimientos(nombre)")
    .order("created_at", { ascending: false });

  return (data ?? []).map((e) => ({
    id: e.id,
    autor: (e.comensales as { nombre: string } | null)?.nombre ?? "Anónimo",
    lugar: (e.establecimientos as { nombre: string } | null)?.nombre ?? "",
    fecha: e.created_at.slice(0, 10),
    estrellas: e.estrellas,
    verificada: e.compra_verificada,
    estado: e.estado,
    texto: e.comentario ?? "",
    establecimientoId: e.establecimiento_id,
  }));
});

// ── Contenido ──────────────────────────────────────────────────

export interface AdminFoto {
  id: string;
  establecimientoId: string;
  anfitrion: string;
  fecha: string;
  estado: "pendiente" | "aprobado" | "rechazado" | "reportado";
  url: string;
}

export const getFotosModeracion = cache(async (): Promise<AdminFoto[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("establecimiento_fotos")
    .select("id, url, estado, created_at, establecimiento_id, establecimientos(nombre)")
    .order("created_at", { ascending: false });

  return (data ?? []).map((f) => ({
    id: f.id,
    establecimientoId: f.establecimiento_id,
    anfitrion: (f.establecimientos as { nombre: string } | null)?.nombre ?? "",
    fecha: f.created_at.slice(0, 10),
    estado: f.estado as AdminFoto["estado"],
    url: f.url,
  }));
});

export interface AdminPick {
  id: string;
  establecimiento: string;
  emoji: string;
  caption: string;
}

export const getPicksEditoriales = cache(async (): Promise<AdminPick[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("picks_editoriales")
    .select("id, caption, establecimientos(nombre, emoji)")
    .order("orden");

  return (data ?? []).map((p) => ({
    id: p.id,
    establecimiento: (p.establecimientos as { nombre: string; emoji: string | null } | null)?.nombre ?? "",
    emoji: (p.establecimientos as { nombre: string; emoji: string | null } | null)?.emoji ?? "🍽️",
    caption: p.caption,
  }));
});

export const getEstablecimientosParaPick = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.from("establecimientos").select("id, nombre").eq("activo", true).order("nombre");
  return data ?? [];
});

// ── Planes ─────────────────────────────────────────────────────

export interface AdminPlan {
  id: string;
  nombre: string;
  precioMensual: number;
  comisionPct: number;
  maxFotosPlatos: number | null;
  maxPromosSimultaneas: number | null;
  tienePromosExclusivas: boolean;
  tieneAnalytics: boolean;
  tieneDestacado: boolean;
}

export const getPlanesAdmin = cache(async (): Promise<AdminPlan[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from("planes").select("*").order("precio_mensual");
  return (data ?? []).map((p) => ({
    id: p.id,
    nombre: p.nombre,
    precioMensual: p.precio_mensual,
    comisionPct: Number(p.comision_pct),
    maxFotosPlatos: p.max_fotos_platos,
    maxPromosSimultaneas: p.max_promos_simultaneas,
    tienePromosExclusivas: p.tiene_promos_exclusivas,
    tieneAnalytics: p.tiene_analytics_comportamiento,
    tieneDestacado: p.tiene_destacado,
  }));
});

// ── Finanzas ───────────────────────────────────────────────────

export interface AdminTransaccion {
  id: string;
  fechaHora: string;
  desc: string;
  contraparte: string;
  venta: number;
  comision: number;
  transferido: boolean;
  estado: string;
}

export const getTransaccionesAdmin = cache(async (): Promise<AdminTransaccion[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("transacciones")
    .select("id, precio_pagado, comision_hungry, transferido, estado, created_at, establecimientos(nombre), promos(nombre)")
    .order("created_at", { ascending: false })
    .limit(50);

  return (data ?? []).map((t) => ({
    id: t.id,
    fechaHora: new Date(t.created_at).toLocaleString("es-CO", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
    desc: (t.promos as { nombre: string } | null)?.nombre ?? "Compra",
    contraparte: (t.establecimientos as { nombre: string } | null)?.nombre ?? "",
    venta: t.precio_pagado,
    comision: t.comision_hungry,
    transferido: t.transferido,
    estado: t.estado,
  }));
});

export const getIngresosSemana = cache(async () => {
  const supabase = await createClient();
  const desde = new Date();
  desde.setDate(desde.getDate() - 28);
  desde.setHours(0, 0, 0, 0);

  const { data } = await supabase
    .from("transacciones")
    .select("comision_hungry, created_at")
    .eq("estado", "confirmada")
    .gte("created_at", desde.toISOString());

  const semanas = [0, 1, 2, 3].map(() => 0);
  const hoy = Date.now();
  for (const t of data ?? []) {
    const diasAtras = Math.floor((hoy - new Date(t.created_at).getTime()) / 86_400_000);
    const semanaIdx = 3 - Math.min(3, Math.floor(diasAtras / 7));
    semanas[semanaIdx] += t.comision_hungry;
  }
  return semanas.map((comisiones, i) => ({ semana: `Sem ${i + 1}`, comisiones, enCurso: i === 3 }));
});

export const getFinanzasResumen = cache(async () => {
  const supabase = await createClient();
  const inicioMes = new Date();
  inicioMes.setDate(1);
  inicioMes.setHours(0, 0, 0, 0);

  const { data } = await supabase
    .from("transacciones")
    .select("precio_pagado, comision_hungry, transferido, estado, created_at")
    .eq("estado", "confirmada")
    .gte("created_at", inicioMes.toISOString());

  const rows = data ?? [];
  return {
    ventasTotal: rows.reduce((s, t) => s + t.precio_pagado, 0),
    comisionesTotal: rows.reduce((s, t) => s + t.comision_hungry, 0),
    transferido: rows.filter((t) => t.transferido).reduce((s, t) => s + t.comision_hungry, 0),
    pendiente: rows.filter((t) => !t.transferido).reduce((s, t) => s + t.comision_hungry, 0),
  };
});

// ── Zonas ──────────────────────────────────────────────────────

export interface AdminZona {
  id: string;
  nombre: string;
  estado: string;
  metaAnfitriones: number;
  anfitriones: number;
}

export const getZonasAdmin = cache(async (): Promise<AdminZona[]> => {
  const supabase = await createClient();
  const [{ data: zonas }, { data: establecimientos }] = await Promise.all([
    supabase.from("zonas").select("id, nombre, estado, meta_anfitriones").order("nombre"),
    supabase.from("establecimientos").select("zona_id").eq("activo", true),
  ]);

  const counts = new Map<string, number>();
  for (const e of establecimientos ?? []) {
    if (e.zona_id) counts.set(e.zona_id, (counts.get(e.zona_id) ?? 0) + 1);
  }

  return (zonas ?? []).map((z) => ({
    id: z.id,
    nombre: z.nombre,
    estado: z.estado,
    metaAnfitriones: z.meta_anfitriones,
    anfitriones: counts.get(z.id) ?? 0,
  }));
});

// ── Configuración ──────────────────────────────────────────────

export const getAdminLog = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.from("admin_log").select("texto, created_at").order("created_at", { ascending: false }).limit(20);
  return (data ?? []).map((l) => ({ texto: l.texto, fecha: new Date(l.created_at).toLocaleString("es-CO", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) }));
});

export const getUsuariosAdmin = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.from("comensales").select("id, nombre").eq("es_admin", true).order("created_at");
  return (data ?? []).map((u) => ({ id: u.id, nombre: u.nombre ?? "Admin" }));
});
