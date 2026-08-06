"use client";

import { IconInfoCircle, IconPlus, IconShieldCheck } from "@tabler/icons-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, HorizTabs } from "@/components/anfitrion/ui";
import type { MiEstablecimiento, PlanRow } from "@/lib/queries-anfitrion";
import { cambiarPlan } from "@/lib/queries-anfitrion-client";

type TabId = "planes" | "multisede" | "pagos" | "metodos";

function fmt(n: number) {
  return n === 0 ? "Gratis" : "$" + n.toLocaleString("es-CO");
}

const MULTISEDE = [
  { n: "2 establecimientos", off: "10% off" },
  { n: "3 establecimientos", off: "15% off" },
  { n: "4 establecimientos", off: "20% off" },
  { n: "5 o más", off: "25% off", destacado: true },
];

export function SuscripcionContent({ establecimiento, planes, trialDiasGratis }: { establecimiento: MiEstablecimiento; planes: PlanRow[]; trialDiasGratis: number }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("planes");
  const [cambiando, setCambiando] = useState<string | null>(null);

  const diasTrial = establecimiento.trialInicio
    ? Math.max(0, trialDiasGratis - Math.floor((Date.now() - new Date(establecimiento.trialInicio).getTime()) / 86400000))
    : null;

  async function onCambiarPlan(planId: string) {
    setCambiando(planId);
    await cambiarPlan(establecimiento.id, planId);
    setCambiando(null);
    router.refresh();
  }

  return (
    <>
      <TopBar title="Mi suscripción" back />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-6">
        <div className="flex items-center justify-between gap-4 rounded-2xl p-5" style={{ background: "linear-gradient(135deg,#1C0A00,#3B1A06)" }}>
          <div className="flex flex-col gap-1.5">
            <div className="font-serif text-xl italic text-[#F5C842]">Plan {establecimiento.planNombre}</div>
            <div className="text-sm text-white/70">
              Precio: <strong className="text-white">{fmt(establecimiento.precioMensual)}</strong>/mes
            </div>
            <div className="mt-0.5 text-[11px] text-white/50">
              Comisión sobre ventas: {establecimiento.comisionPct}% · {establecimiento.maxPromosSimultaneas ?? "∞"} promos simultáneas
            </div>
          </div>
          {diasTrial != null && (
            <div className="flex flex-shrink-0 flex-col items-end gap-1">
              <div className="font-serif text-3xl italic text-[#F5C842]">{diasTrial}</div>
              <div className="text-[10px] text-white/50">días gratis restantes</div>
            </div>
          )}
        </div>

        <HorizTabs
          tabs={[
            { id: "planes", label: "Cambiar plan" },
            { id: "multisede", label: "Multisede" },
            { id: "pagos", label: "Historial de pagos" },
            { id: "metodos", label: "Métodos de pago" },
          ]}
          active={tab}
          onChange={setTab}
        />

        {tab === "planes" && (
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-4 gap-2.5">
              {planes.map((p) => {
                const esActual = p.id === establecimiento.planId;
                return (
                  <div key={p.id} className="flex flex-col overflow-hidden rounded-xl border" style={esActual ? { borderColor: "#C8870A", boxShadow: "0 0 0 1px #C8870A" } : { borderColor: "var(--color-border-tertiary)" }}>
                    <div className="border-b p-3.5" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                      <div className="mb-1.5 h-3.5 text-[9px] font-medium text-[#C8870A]">{esActual ? "✦ TU PLAN ACTUAL" : ""}</div>
                      <div className="font-serif text-sm italic" style={{ color: esActual ? "#C8870A" : undefined }}>
                        {p.nombre}
                      </div>
                      <div className="mt-1 font-serif text-xl italic leading-none">{fmt(p.precioMensual)}</div>
                      {p.precioMensual > 0 && (
                        <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                          /mes
                        </div>
                      )}
                    </div>
                    <div className="flex-1 p-3 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                      <FeatRow ok={p.maxFotosPlatos == null || p.maxFotosPlatos > 0} label={p.maxFotosPlatos == null ? "Fotos ilimitadas" : `${p.maxFotosPlatos} fotos de platos`} />
                      <FeatRow ok={p.maxPromosSimultaneas == null || p.maxPromosSimultaneas > 0} label={p.maxPromosSimultaneas == null ? "Promos ilimitadas" : `${p.maxPromosSimultaneas} promo${p.maxPromosSimultaneas === 1 ? "" : "s"} simultánea${p.maxPromosSimultaneas === 1 ? "" : "s"}`} />
                      <FeatRow ok={p.tienePromosExclusivas} label="Promos exclusivas Premium" />
                      <FeatRow ok={p.tieneDestacado} label="Destacado en búsquedas" />
                      <FeatRow ok={p.tieneAnalytics} label="Analytics Pro 🔥" />
                    </div>
                    <div className="border-t p-3" style={{ borderColor: "var(--color-border-tertiary)" }}>
                      <button
                        disabled={esActual || cambiando === p.id}
                        onClick={() => onCambiarPlan(p.id)}
                        className="w-full rounded-lg py-1.5 text-[11px] disabled:cursor-default"
                        style={esActual ? { background: "var(--color-background-tertiary)", color: "var(--color-text-secondary)" } : { background: "#C8870A", color: "#fff" }}
                      >
                        {esActual ? "Plan actual" : cambiando === p.id ? "Cambiando..." : `Cambiar a ${p.nombre}`}
                      </button>
                      <div className="mt-1.5 text-center text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        Comisión: <strong>{p.comisionPct}%</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 rounded-xl p-3.5 text-[11px]" style={{ background: "#F0FDF4", border: "0.5px solid #BBF7D0", color: "#166534" }}>
              <IconShieldCheck size={16} className="flex-shrink-0" />
              Cambiar de plan aquí actualiza tu comisión y límites de inmediato — es un cambio real en la base de datos.
            </div>
          </div>
        )}

        {tab === "multisede" && (
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-1.5 rounded-lg p-2.5 text-[11px]" style={{ background: "#EFF6FF", color: "#1E40AF" }}>
              <IconInfoCircle size={14} className="flex-shrink-0" />
              Multisede es ilustrativo — el modelo de datos hoy soporta un establecimiento por cuenta. Varios puntos de venta es una fase futura.
            </div>
            <Card title="Descuentos para la misma marca">
              <div className="grid grid-cols-4 gap-2">
                {MULTISEDE.map((m) => (
                  <div key={m.n} className="rounded-lg p-2.5 text-center" style={{ background: "var(--color-background-secondary)", border: m.destacado ? "0.5px solid #C8870A" : undefined }}>
                    <div className="mb-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {m.n}
                    </div>
                    <div className="font-medium text-[#166534]">{m.off}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3.5 rounded-lg p-3" style={{ background: "var(--color-background-secondary)" }}>
                <Btn variant="primary" disabled>
                  <IconPlus size={12} /> Agregar establecimiento (próximamente)
                </Btn>
              </div>
            </Card>
          </div>
        )}

        {tab === "pagos" && (
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-1.5 rounded-lg p-2.5 text-[11px]" style={{ background: "#EFF6FF", color: "#1E40AF" }}>
              <IconInfoCircle size={14} className="flex-shrink-0" />
              No hay integración real de facturación (Wompi) todavía — esto es solo una vista previa.
            </div>
            <Card title="Historial de pagos">
              <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Sin cobros registrados aún.
              </p>
            </Card>
          </div>
        )}

        {tab === "metodos" && (
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-1.5 rounded-lg p-2.5 text-[11px]" style={{ background: "#EFF6FF", color: "#1E40AF" }}>
              <IconInfoCircle size={14} className="flex-shrink-0" />
              La gestión de métodos de pago requiere integrar una pasarela real (Wompi) — pendiente.
            </div>
            <Card title="Métodos de pago registrados" action={<Btn variant="primary" disabled><IconPlus size={12} /> Agregar</Btn>}>
              <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Sin métodos de pago registrados.
              </p>
            </Card>
          </div>
        )}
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
