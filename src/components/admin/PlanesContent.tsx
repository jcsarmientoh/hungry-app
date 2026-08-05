"use client";

import { IconInfoCircle } from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card } from "@/components/admin/ui";
import type { AdminPlan } from "@/lib/queries-admin";
import { cambiarComisionPlan, cambiarPrecioPlan } from "@/lib/queries-admin-client";
import type { Database } from "@/lib/supabase/database.types";

type PlanId = Database["public"]["Enums"]["plan_anfitrion"];

function fmt(n: number) {
  return n === 0 ? "Gratis" : "$" + n.toLocaleString("es-CO");
}

const PLAN_COLOR: Record<string, string> = { gratuito: "#166534", basico: "#374151", estandar: "#1E40AF", pro: "#92400E" };
const ADMIN_MULTISEDE = [
  { n: "2 establecimientos", off: 10 },
  { n: "3 establecimientos", off: 15 },
  { n: "4 establecimientos", off: 20 },
  { n: "5 o más", off: 25 },
];

export function PlanesContent({ planes }: { planes: AdminPlan[] }) {
  const router = useRouter();
  const [precios, setPrecios] = useState<Record<string, string>>(Object.fromEntries(planes.map((p) => [p.id, String(p.precioMensual)])));
  const [comisiones, setComisiones] = useState<Record<string, string>>(Object.fromEntries(planes.map((p) => [p.id, String(p.comisionPct)])));
  const [guardando, setGuardando] = useState<string | null>(null);

  async function guardarPrecio(p: AdminPlan) {
    const nuevo = Number(precios[p.id]);
    if (Number.isNaN(nuevo)) return;
    setGuardando(p.id);
    await cambiarPrecioPlan(p.id as PlanId, nuevo);
    setGuardando(null);
    router.refresh();
  }

  async function guardarComision(p: AdminPlan) {
    const nuevo = Number(comisiones[p.id]);
    if (Number.isNaN(nuevo)) return;
    setGuardando(p.id);
    await cambiarComisionPlan(p.id as PlanId, nuevo, p.nombre);
    setGuardando(null);
    router.refresh();
  }

  return (
    <>
      <TopBar title="Planes y precios" right={<Link href="/admin/configuracion"><Btn>Historial de cambios</Btn></Link>} />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
        <div className="grid grid-cols-4 gap-2.5">
          {planes.map((p) => (
            <div key={p.id} className="flex flex-col overflow-hidden rounded-xl border" style={p.tieneDestacado ? { borderColor: "#C8870A", boxShadow: "0 0 0 1px #C8870A" } : { borderColor: "var(--color-border-tertiary)" }}>
              <div className="border-b p-3.5" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                <div className="text-sm font-medium" style={{ color: PLAN_COLOR[p.id] }}>{p.nombre}</div>
                <div className="mt-1 text-xl font-medium leading-none">{fmt(p.precioMensual)}</div>
                {p.precioMensual > 0 && <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>/mes</div>}
                <div className="mt-2 flex items-center gap-1.5">
                  <input
                    type="number"
                    value={precios[p.id] ?? ""}
                    onChange={(e) => setPrecios((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    className="w-full rounded-lg border px-2 py-1 text-[11px] outline-none"
                    style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-primary)" }}
                  />
                  <Btn disabled={guardando === p.id} onClick={() => guardarPrecio(p)}>OK</Btn>
                </div>
              </div>
              <div className="flex-1 p-3 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                <FeatRow ok label={p.maxFotosPlatos == null ? "Fotos ilimitadas" : `${p.maxFotosPlatos} fotos de platos`} />
                <FeatRow ok label={p.maxPromosSimultaneas == null ? "Promos ilimitadas" : `${p.maxPromosSimultaneas} promo${p.maxPromosSimultaneas === 1 ? "" : "s"} simultánea${p.maxPromosSimultaneas === 1 ? "" : "s"}`} />
                <FeatRow ok={p.tienePromosExclusivas} label="Promos exclusivas Premium" />
                <FeatRow ok={p.tieneDestacado} label="Destacado en búsquedas" />
                <FeatRow ok={p.tieneAnalytics} label="Analytics" />
              </div>
              <div className="border-t p-3" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <div className="mb-1.5 flex items-center justify-center gap-1.5 text-[11px]">
                  <span style={{ color: "var(--color-text-secondary)" }}>Comisión:</span>
                  <input
                    type="number"
                    value={comisiones[p.id] ?? ""}
                    onChange={(e) => setComisiones((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    className="w-14 rounded-lg border px-1.5 py-0.5 text-center text-[11px] outline-none"
                    style={{ borderColor: "var(--color-border-tertiary)" }}
                  />
                  <span style={{ color: "var(--color-text-secondary)" }}>%</span>
                  <button onClick={() => guardarComision(p)} disabled={guardando === p.id} className="text-[10px] underline" style={{ color: "#C8870A" }}>
                    guardar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Card title="Descuentos multisede">
          <div className="mb-2.5 flex items-center gap-1.5 rounded-lg p-2 text-[11px]" style={{ background: "#EFF6FF", color: "#1E3A5F" }}>
            <IconInfoCircle size={14} className="flex-shrink-0" />
            Ilustrativo — el modelo de datos hoy soporta un establecimiento por cuenta.
          </div>
          <div className="grid grid-cols-4 gap-2">
            {ADMIN_MULTISEDE.map((m) => (
              <div key={m.n} className="rounded-lg p-3 text-center" style={{ background: "var(--color-background-secondary)" }}>
                <div className="mb-1 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{m.n}</div>
                <div className="text-sm font-medium" style={{ color: "#166534" }}>{m.off}% off</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

function FeatRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-start gap-1.5 py-1">
      <span style={{ color: ok ? "#22C55E" : "var(--color-border-tertiary)" }}>{ok ? "✓" : "✕"}</span>
      <span>{label}</span>
    </div>
  );
}
