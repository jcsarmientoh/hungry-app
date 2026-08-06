"use client";

import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";

type PlanAnfitrion = Database["public"]["Enums"]["plan_anfitrion"];

export async function registrarAdmin(email: string, password: string) {
  const supabase = createClient();

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email, password });
  if (signUpError || !signUpData.user) return { error: signUpError };

  // Solo funciona si todavía no existe ningún admin (política "primer admin se
  // autoasigna" en la migración) — si ya hay uno, esta update no afecta ninguna fila.
  const { data, error } = await supabase
    .from("comensales")
    .update({ es_admin: true })
    .eq("id", signUpData.user.id)
    .select("es_admin")
    .maybeSingle();

  if (error) return { error };
  if (!data?.es_admin) return { error: new Error("Ya existe un administrador — pide que te inviten desde Configuración → Usuarios admin.") };

  return { error: null };
}

export async function registrarLog(texto: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("admin_log").insert({ admin_id: user.id, texto });
}

export async function aplicarSancion(establecimientoId: string, tipo: "advertencia" | "suspension", motivo: string, nombreNegocio: string) {
  const supabase = createClient();
  const { count } = await supabase.from("sanciones").select("id", { count: "exact", head: true }).eq("establecimiento_id", establecimientoId);
  const { error } = await supabase.from("sanciones").insert({
    establecimiento_id: establecimientoId,
    numero_vez: (count ?? 0) + 1,
    tipo,
    motivo,
    duracion_dias: tipo === "suspension" ? 30 : null,
  });
  if (error) return { error };
  if (tipo === "suspension") {
    await supabase.from("establecimientos").update({ activo: false }).eq("id", establecimientoId);
  }
  await registrarLog(`aplicó ${tipo === "suspension" ? "una suspensión" : "una advertencia"} a ${nombreNegocio}.`);
  return { error: null };
}

export async function reactivarEstablecimiento(establecimientoId: string, nombreNegocio: string) {
  const supabase = createClient();
  const { error } = await supabase.from("establecimientos").update({ activo: true }).eq("id", establecimientoId);
  if (!error) await registrarLog(`reactivó ${nombreNegocio}.`);
  return { error };
}

export async function activarPremiumManual(comensalId: string, nombreComensal: string) {
  const supabase = createClient();
  const { error } = await supabase.from("comensales").update({ premium: true, premium_desde: new Date().toISOString() }).eq("id", comensalId);
  if (!error) await registrarLog(`activó Premium manual para ${nombreComensal}.`);
  return { error };
}

export async function moderarEvaluacion(id: string, estado: "publicada" | "oculta" | "reportada") {
  const supabase = createClient();
  const { error } = await supabase.from("evaluaciones").update({ estado }).eq("id", id);
  return { error };
}

export async function moderarFoto(id: string, estado: "aprobado" | "rechazado" | "reportado") {
  const supabase = createClient();
  const { error } = await supabase.from("establecimiento_fotos").update({ estado }).eq("id", id);
  return { error };
}

export async function crearPick(establecimientoId: string, caption: string) {
  const supabase = createClient();
  const { error } = await supabase.from("picks_editoriales").insert({ establecimiento_id: establecimientoId, caption });
  return { error };
}

export async function eliminarPick(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("picks_editoriales").delete().eq("id", id);
  return { error };
}

export async function cambiarComisionPlan(planId: PlanAnfitrion, comisionPct: number, nombrePlan: string) {
  const supabase = createClient();
  const { error } = await supabase.from("planes").update({ comision_pct: comisionPct }).eq("id", planId);
  if (!error) await registrarLog(`cambió la comisión del plan ${nombrePlan} a ${comisionPct}%.`);
  return { error };
}

export async function cambiarPrecioPlan(planId: PlanAnfitrion, precioMensual: number) {
  const supabase = createClient();
  const { error } = await supabase.from("planes").update({ precio_mensual: precioMensual }).eq("id", planId);
  return { error };
}

export async function marcarTransferidas(ids: string[]) {
  const supabase = createClient();
  const { error } = await supabase.from("transacciones").update({ transferido: true, transferida_at: new Date().toISOString() }).in("id", ids);
  if (!error) await registrarLog(`transfirió ${ids.length} comisión(es) pendiente(s).`);
  return { error };
}

export async function cambiarEstadoZona(zonaId: string, estado: string, nombreZona: string) {
  const supabase = createClient();
  const { error } = await supabase.from("zonas").update({ estado }).eq("id", zonaId);
  if (!error) await registrarLog(`cambió el estado de la zona ${nombreZona} a ${estado}.`);
  return { error };
}

export async function actualizarConfig(key: string, value: unknown, descripcion: string) {
  const supabase = createClient();
  const { error } = await supabase.from("app_config").upsert({ key, value: value as never });
  if (!error) await registrarLog(`cambió ${descripcion}.`);
  return { error };
}
