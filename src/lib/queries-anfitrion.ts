import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { TIPO_LABEL } from "@/lib/labels";

export interface MiEstablecimiento {
  id: string;
  nombre: string;
  tipo: string;
  tipoRaw: string;
  tiposCocina: string[];
  descripcion: string | null;
  direccion: string | null;
  telefono: string | null;
  capacidad: number | null;
  idiomas: string[];
  wifi: boolean;
  parqueadero: boolean;
  valetParking: boolean;
  domicilio: boolean;
  paraLlevar: boolean;
  enSitio: boolean;
  puertaCerrada: boolean;
  abiertoAhora: boolean;
  subdominio: string | null;
  planId: string;
  planNombre: string;
  comisionPct: number;
  precioMensual: number;
  maxPromosSimultaneas: number | null;
  trialInicio: string | null;
}

export const getMiEstablecimiento = cache(async (userId: string): Promise<MiEstablecimiento | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("establecimientos")
    .select(
      "id, nombre, tipo, tipos_cocina, descripcion, direccion, telefono, capacidad, idiomas, wifi, parqueadero, valet_parking, domicilio, para_llevar, en_sitio, puerta_cerrada, abierto_ahora, subdominio, plan_id, trial_inicio, planes(nombre, comision_pct, precio_mensual, max_promos_simultaneas)",
    )
    .eq("owner_id", userId)
    .maybeSingle();

  if (error || !data) {
    if (error) console.error("getMiEstablecimiento:", error);
    return null;
  }

  return {
    id: data.id,
    nombre: data.nombre,
    tipo: TIPO_LABEL[data.tipo] ?? data.tipo,
    tipoRaw: data.tipo,
    tiposCocina: data.tipos_cocina ?? [],
    descripcion: data.descripcion,
    direccion: data.direccion,
    telefono: data.telefono,
    capacidad: data.capacidad,
    idiomas: data.idiomas ?? [],
    wifi: data.wifi,
    parqueadero: data.parqueadero,
    valetParking: data.valet_parking,
    domicilio: data.domicilio,
    paraLlevar: data.para_llevar,
    enSitio: data.en_sitio,
    puertaCerrada: data.puerta_cerrada,
    abiertoAhora: data.abierto_ahora,
    subdominio: data.subdominio,
    planId: data.plan_id,
    planNombre: data.planes?.nombre ?? data.plan_id,
    comisionPct: data.planes?.comision_pct ?? 0,
    precioMensual: data.planes?.precio_mensual ?? 0,
    maxPromosSimultaneas: data.planes?.max_promos_simultaneas ?? null,
    trialInicio: data.trial_inicio,
  };
});

export interface PlatoAnfitrion {
  id: string;
  emoji: string;
  categoria: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  precioOriginal: number | null;
  stock: number | null;
  disponible: boolean;
}

export async function getPlatosPropios(establecimientoId: string): Promise<PlatoAnfitrion[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("platos")
    .select("id, emoji, categoria, nombre, descripcion, precio, precio_original, stock, disponible")
    .eq("establecimiento_id", establecimientoId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("getPlatosPropios:", error);
    return [];
  }

  return data.map((p) => ({
    id: p.id,
    emoji: p.emoji ?? "🍽️",
    categoria: p.categoria,
    nombre: p.nombre,
    descripcion: p.descripcion,
    precio: p.precio,
    precioOriginal: p.precio_original,
    stock: p.stock,
    disponible: p.disponible,
  }));
}

export interface PromoAnfitrion {
  id: string;
  tipo: string;
  nombre: string;
  precioOriginal: number;
  precioHungry: number;
  modalidad: string;
  valorEmpaque: number;
  soloPremium: boolean;
  activa: boolean;
  vendidosHoy: number;
  ingresosHoy: number;
}

export async function getPromosPropias(establecimientoId: string): Promise<PromoAnfitrion[]> {
  const supabase = await createClient();
  const hoyInicio = new Date();
  hoyInicio.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from("promos")
    .select("id, tipo, nombre, precio_original, precio_hungry, modalidad, valor_empaque, solo_premium, activa, transacciones(precio_pagado, created_at)")
    .eq("establecimiento_id", establecimientoId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("getPromosPropias:", error);
    return [];
  }

  return data.map((p) => {
    const ventasHoy = (p.transacciones ?? []).filter((t) => new Date(t.created_at) >= hoyInicio);
    return {
      id: p.id,
      tipo: p.tipo,
      nombre: p.nombre,
      precioOriginal: p.precio_original,
      precioHungry: p.precio_hungry,
      modalidad: p.modalidad,
      valorEmpaque: p.valor_empaque,
      soloPremium: p.solo_premium,
      activa: p.activa,
      vendidosHoy: ventasHoy.length,
      ingresosHoy: ventasHoy.reduce((sum, t) => sum + t.precio_pagado, 0),
    };
  });
}

export interface TransaccionHoy {
  id: string;
  hora: string;
  detalle: string;
  monto: number;
  codigoQr: string;
  estado: string;
}

export interface KpisHoy {
  ventasHoy: number;
  pedidosHoy: number;
  comisionHoy: number;
  comensalesUnicos: number;
  transacciones: TransaccionHoy[];
}

export async function getKpisHoy(establecimientoId: string): Promise<KpisHoy> {
  const supabase = await createClient();
  const hoyInicio = new Date();
  hoyInicio.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from("transacciones")
    .select("id, precio_pagado, comision_hungry, comensal_id, estado, created_at, codigo_qr, promos(nombre), comensales(nombre)")
    .eq("establecimiento_id", establecimientoId)
    .gte("created_at", hoyInicio.toISOString())
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("getKpisHoy:", error);
    return { ventasHoy: 0, pedidosHoy: 0, comisionHoy: 0, comensalesUnicos: 0, transacciones: [] };
  }

  const confirmadas = data.filter((t) => t.estado === "confirmada");

  return {
    ventasHoy: confirmadas.reduce((sum, t) => sum + t.precio_pagado, 0),
    pedidosHoy: confirmadas.length,
    comisionHoy: confirmadas.reduce((sum, t) => sum + t.comision_hungry, 0),
    comensalesUnicos: new Set(confirmadas.map((t) => t.comensal_id)).size,
    transacciones: data.map((t) => ({
      id: t.id,
      hora: new Date(t.created_at).toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" }),
      detalle: `${t.promos?.nombre ?? "Compra"} · ${t.comensales?.nombre ?? "Comensal"}`,
      monto: t.precio_pagado,
      codigoQr: t.codigo_qr,
      estado: t.estado,
    })),
  };
}

export async function getPedidosPendientes(establecimientoId: string): Promise<TransaccionHoy[]> {
  const kpis = await getKpisHoy(establecimientoId);
  return kpis.transacciones.filter((t) => t.estado === "pendiente");
}

export interface PlanRow {
  id: string;
  nombre: string;
  precioMensual: number;
  precioAnual: number | null;
  comisionPct: number;
  maxFotosPlatos: number | null;
  maxPromosSimultaneas: number | null;
  tienePromosExclusivas: boolean;
  tieneAnalytics: boolean;
  tieneDestacado: boolean;
}

export async function getPlanes(): Promise<PlanRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("planes").select("*");
  if (error || !data) {
    console.error("getPlanes:", error);
    return [];
  }
  const orden = ["gratuito", "basico", "estandar", "pro"];
  return data
    .map((p) => ({
      id: p.id,
      nombre: p.nombre,
      precioMensual: p.precio_mensual,
      precioAnual: p.precio_anual,
      comisionPct: Number(p.comision_pct),
      maxFotosPlatos: p.max_fotos_platos,
      maxPromosSimultaneas: p.max_promos_simultaneas,
      tienePromosExclusivas: p.tiene_promos_exclusivas,
      tieneAnalytics: p.tiene_analytics_comportamiento,
      tieneDestacado: p.tiene_destacado,
    }))
    .sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
}

export interface VentaHistorial {
  id: string;
  promoNombre: string;
  fecha: string;
  monto: number;
  estado: string;
}

export async function getHistorialVentas(establecimientoId: string): Promise<VentaHistorial[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transacciones")
    .select("id, precio_pagado, created_at, estado, promos(nombre)")
    .eq("establecimiento_id", establecimientoId)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error || !data) {
    console.error("getHistorialVentas:", error);
    return [];
  }

  return data.map((t) => ({
    id: t.id,
    promoNombre: t.promos?.nombre ?? "Compra",
    fecha: new Date(t.created_at).toLocaleDateString("es-CO", { day: "numeric", month: "short" }),
    monto: t.precio_pagado,
    estado: t.estado,
  }));
}

export interface FotoEstablecimiento {
  id: string;
  url: string;
  estado: string;
  path: string;
}

export async function getMisFotos(establecimientoId: string): Promise<FotoEstablecimiento[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("establecimiento_fotos")
    .select("id, url, estado")
    .eq("establecimiento_id", establecimientoId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("getMisFotos:", error);
    return [];
  }

  return data.map((f) => ({
    id: f.id,
    url: f.url,
    estado: f.estado,
    path: f.url.split(`/establecimiento-fotos/`)[1] ?? "",
  }));
}
