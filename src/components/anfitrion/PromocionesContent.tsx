"use client";

import { IconPlus, IconTrash, IconInfoCircle, IconCheck } from "@tabler/icons-react";
import { useState } from "react";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, HorizTabs } from "@/components/anfitrion/ui";
import type { MiEstablecimiento, PromoAnfitrion, VentaHistorial } from "@/lib/queries-anfitrion";
import { crearPromo, eliminarPromo, togglePromoActiva } from "@/lib/queries-anfitrion-client";
import type { Database } from "@/lib/supabase/database.types";

type TabId = "activas" | "nueva" | "historial";
type TipoPromo = Database["public"]["Enums"]["tipo_promo"];

const TIPOS_PROMO: { id: TipoPromo; emoji: string; nombre: string; desc: string; modalidad: string; rango: [number, number] }[] = [
  { id: "happy_hour", emoji: "🍹", nombre: "Happy hour", desc: "Descuento en horas específicas", modalidad: "ambas", rango: [5, 30] },
  { id: "hora_valle", emoji: "⏰", nombre: "Hora valle", desc: "Atrae comensales en horas bajas", modalidad: "ambas", rango: [5, 30] },
  { id: "anti_desperdicio", emoji: "🌱", nombre: "Anti-desperdicio", desc: "Menú sorpresa al final del día", modalidad: "ambas", rango: [40, 60] },
  { id: "2x1", emoji: "🎁", nombre: "2x1", desc: "Lleva 2 paga 1 en productos (50% fijo)", modalidad: "ambas", rango: [50, 50] },
  { id: "onces", emoji: "☕", nombre: "Onces / Merienda", desc: "Combo especial media mañana/tarde", modalidad: "ambas", rango: [5, 30] },
  { id: "libre", emoji: "✨", nombre: "Descuento libre", desc: "Define tu propio descuento", modalidad: "ambas", rango: [5, 30] },
];

const PROMO_TIPO_LABEL: Record<string, string> = {
  happy_hour: "Happy hour",
  hora_valle: "Hora valle",
  anti_desperdicio: "Anti-desperdicio",
  "2x1": "2x1",
  onces: "Onces",
  libre: "Descuento libre",
};

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

export function PromocionesContent({ establecimiento, promos: promosIniciales, historial }: { establecimiento: MiEstablecimiento; promos: PromoAnfitrion[]; historial: VentaHistorial[] }) {
  const [tab, setTab] = useState<TabId>("activas");
  const [promos, setPromos] = useState(promosIniciales);
  const [tipoSel, setTipoSel] = useState(TIPOS_PROMO[0].id);
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [phungry, setPhungry] = useState("");
  const [empaque, setEmpaque] = useState("0");
  const [soloPremium, setSoloPremium] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const tipoActual = TIPOS_PROMO.find((t) => t.id === tipoSel)!;
  const activasCount = promos.filter((p) => p.activa).length;
  const descuento = precio && phungry ? Math.round((1 - Number(phungry) / Number(precio)) * 100) : null;
  const descuentoValido = descuento != null && descuento >= tipoActual.rango[0] && descuento <= tipoActual.rango[1];

  async function onToggle(i: number) {
    const p = promos[i];
    setPromos((prev) => prev.map((x, xi) => (xi === i ? { ...x, activa: !x.activa } : x)));
    await togglePromoActiva(p.id, !p.activa);
  }

  async function onEliminar(i: number) {
    const p = promos[i];
    setPromos((prev) => prev.filter((_, xi) => xi !== i));
    await eliminarPromo(p.id);
  }

  async function crear() {
    setErrorMsg(null);
    if (!nombre.trim() || !precio || !phungry) return;
    if (establecimiento.maxPromosSimultaneas != null && activasCount >= establecimiento.maxPromosSimultaneas) {
      setErrorMsg(`Tu plan ${establecimiento.planNombre} permite máximo ${establecimiento.maxPromosSimultaneas} promos simultáneas activas.`);
      return;
    }
    if (!descuentoValido) {
      setErrorMsg(`El descuento para ${tipoActual.nombre} debe estar entre ${tipoActual.rango[0]}% y ${tipoActual.rango[1]}%.`);
      return;
    }
    setGuardando(true);
    const { error } = await crearPromo({
      establecimientoId: establecimiento.id,
      tipo: tipoSel,
      nombre,
      precioOriginal: Number(precio),
      precioHungry: Number(phungry),
      modalidad: "ambas",
      valorEmpaque: Number(empaque) || 0,
      soloPremium,
    });
    setGuardando(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setPromos((prev) => [
      { id: crypto.randomUUID(), tipo: tipoSel, nombre, precioOriginal: Number(precio), precioHungry: Number(phungry), modalidad: "ambas", valorEmpaque: Number(empaque) || 0, soloPremium, activa: true, vendidosHoy: 0, ingresosHoy: 0 },
      ...prev,
    ]);
    setNombre("");
    setPrecio("");
    setPhungry("");
    setEmpaque("0");
    setSoloPremium(false);
    setTab("activas");
  }

  return (
    <>
      <TopBar
        title="Mis promociones"
        back
        right={
          <Btn variant="primary" onClick={() => setTab("nueva")}>
            <IconPlus size={14} /> Nueva promo
          </Btn>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <HorizTabs
            tabs={[
              { id: "activas", label: `Mis promociones (${promos.length})` },
              { id: "nueva", label: "+ Nueva promo" },
              { id: "historial", label: "Historial" },
            ]}
            active={tab}
            onChange={setTab}
          />
          <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
            Plan {establecimiento.planNombre} ·{" "}
            <strong className="text-[#C8870A]">
              {activasCount} de {establecimiento.maxPromosSimultaneas ?? "∞"}
            </strong>{" "}
            promos activas
          </span>
        </div>

        {tab === "activas" && (
          <div className="flex flex-col gap-3">
            {promos.length === 0 && (
              <p className="py-10 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Aún no tienes promociones.{" "}
                <button onClick={() => setTab("nueva")} className="text-[#C8870A]">
                  Crea la primera →
                </button>
              </p>
            )}
            {promos.map((p, i) => {
              const pct = Math.round(((p.precioOriginal - p.precioHungry) / p.precioOriginal) * 100);
              return (
                <div key={p.id} className="overflow-hidden rounded-xl border transition-opacity" style={{ borderColor: p.activa ? "#22C55E" : "var(--color-border-tertiary)", opacity: p.activa ? 1 : 0.7 }}>
                  <div className="flex items-center gap-2.5 border-b p-3" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-lg" style={{ background: "var(--color-background-secondary)" }}>
                      {TIPOS_PROMO.find((t) => t.id === p.tipo)?.emoji ?? "🏷️"}
                    </div>
                    <div className="flex-1">
                      <div className="font-serif text-[13px] italic">{p.nombre}</div>
                      <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        {PROMO_TIPO_LABEL[p.tipo] ?? p.tipo} {p.soloPremium ? "· Solo Premium ✦" : ""}
                      </div>
                    </div>
                    <span className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-medium" style={p.activa ? { background: "#F0FDF4", color: "#166534" } : { background: "#F3F4F6", color: "#6B7280" }}>
                      {p.activa ? "🟢 Activa" : "⏸ Pausada"}
                    </span>
                    <button onClick={() => onToggle(i)} className="relative h-5 w-9 flex-shrink-0 rounded-full transition-colors" style={{ background: p.activa ? "#22C55E" : "#D1D5DB" }}>
                      <span className="absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white transition-all" style={{ left: p.activa ? 19 : 3 }} />
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2.5 p-3">
                    <Stat label="Precio local" value={fmt(p.precioOriginal)} />
                    <Stat label="Precio Hungry" value={fmt(p.precioHungry)} color="#C8870A" />
                    <Stat label="Descuento" value={`${pct}%`} color="#166534" />
                    <Stat label="Vendidos hoy" value={String(p.vendidosHoy)} />
                  </div>
                  <div className="flex items-center justify-between border-t p-2.5 px-3" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                    <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {fmt(p.ingresosHoy)} en ventas hoy
                    </span>
                    <Btn onClick={() => onEliminar(i)}>
                      <IconTrash size={12} /> Eliminar
                    </Btn>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "nueva" && (
          <div className="flex flex-col gap-3.5">
            <Card title="Tipo de promoción">
              <div className="grid grid-cols-3 gap-2">
                {TIPOS_PROMO.map((t) => (
                  <button key={t.id} onClick={() => setTipoSel(t.id)} className="rounded-lg border p-3 text-center" style={tipoSel === t.id ? { borderColor: "#C8870A", background: "#FFFBEB" } : { borderColor: "var(--color-border-tertiary)" }}>
                    <div className="mb-1.5 text-xl">{t.emoji}</div>
                    <div className="text-[11px] font-medium">{t.nombre}</div>
                    <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {t.desc}
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            <Card title={`Configurar — ${tipoActual.nombre}`}>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <FieldSm label="Nombre de la promoción" value={nombre} onChange={setNombre} placeholder="Ej: Happy hour de la tarde" />
                </div>
                <FieldSm label="Precio en tu local" value={precio} onChange={setPrecio} placeholder="22000" type="number" />
                <FieldSm label="Precio en Hungry" value={phungry} onChange={setPhungry} placeholder="18000" type="number" />
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                    Descuento
                  </label>
                  <div className="rounded-lg border px-2.5 py-1.5 text-xs font-medium" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)", color: descuento != null ? (descuentoValido ? "#166534" : "#991B1B") : undefined }}>
                    {descuento != null ? `${descuento}% de descuento` : "—"}
                  </div>
                </div>
                <FieldSm label="Valor del empaque (para llevar)" value={empaque} onChange={setEmpaque} type="number" />
              </div>

              <div className="mt-3 flex items-center justify-between rounded-lg border p-2.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <div>
                  <div className="text-xs font-medium">Solo para comensales Premium ✦</div>
                  <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                    Esta promo solo aparece para comensales con plan Premium
                  </div>
                </div>
                <button onClick={() => setSoloPremium((v) => !v)} className="relative h-[18px] w-8 flex-shrink-0 rounded-full transition-colors" style={{ background: soloPremium ? "#22C55E" : "#D1D5DB" }}>
                  <span className="absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all" style={{ left: soloPremium ? 17 : 3 }} />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-1.5 rounded-lg p-2.5 text-[11px]" style={{ background: "#FFFBEB", color: "#78350F" }}>
                <IconInfoCircle size={14} className="flex-shrink-0" />
                {tipoActual.rango[0] === tipoActual.rango[1]
                  ? `El descuento para ${tipoActual.nombre} debe ser exactamente ${tipoActual.rango[0]}%.`
                  : `El descuento para ${tipoActual.nombre} debe estar entre ${tipoActual.rango[0]}% y ${tipoActual.rango[1]}%.`}
              </div>

              {errorMsg && <p className="mt-2 text-xs text-red-600">{errorMsg}</p>}

              <div className="mt-3.5 flex justify-end gap-2">
                <Btn onClick={() => setTab("activas")}>Cancelar</Btn>
                <Btn variant="primary" onClick={crear} disabled={guardando}>
                  <IconCheck size={12} /> {guardando ? "Creando..." : "Crear promoción"}
                </Btn>
              </div>
            </Card>
          </div>
        )}

        {tab === "historial" && (
          <Card title="Historial de ventas por promo">
            {historial.length === 0 ? (
              <p className="py-6 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Todavía no hay ventas registradas.
              </p>
            ) : (
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b text-left" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    {["Promo", "Fecha", "Monto", "Estado"].map((h) => (
                      <th key={h} className="pb-2 text-[10px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {historial.map((h) => (
                    <tr key={h.id} className="border-b last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                      <td className="py-2 font-serif italic">{h.promoNombre}</td>
                      <td className="py-2" style={{ color: "var(--color-text-secondary)" }}>
                        {h.fecha}
                      </td>
                      <td className="py-2 font-medium text-[#C8870A]">{fmt(h.monto)}</td>
                      <td className="py-2">
                        <span className="rounded-full px-1.5 py-0.5 text-[10px]" style={h.estado === "confirmada" ? { background: "#F0FDF4", color: "#166534" } : { background: "#FFF7ED", color: "#92400E" }}>
                          {h.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        )}
      </div>
    </>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </span>
      <span className="text-[13px] font-medium" style={{ color }}>
        {value}
      </span>
    </div>
  );
}

function FieldSm({ label, value, onChange, placeholder, type }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </label>
      <input type={type ?? "text"} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} />
    </div>
  );
}
