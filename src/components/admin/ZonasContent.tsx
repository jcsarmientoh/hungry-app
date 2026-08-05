"use client";

import { useState } from "react";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, Kpi } from "@/components/admin/ui";
import { ADMIN_ZONAS, type AdminZona } from "@/lib/admin-mock-data";

const ESTADO_TONE: Record<AdminZona["estado"], { background: string; color: string; label: string }> = {
  activa: { background: "#F0FDF4", color: "#166534", label: "Activa" },
  onboarding: { background: "#FFFBEB", color: "#92400E", label: "Onboarding" },
  planeacion: { background: "#EFF6FF", color: "#1E40AF", label: "Planeación" },
  futura: { background: "#F3F4F6", color: "#6B7280", label: "Futura" },
};

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

export function ZonasContent() {
  const [sel, setSel] = useState<AdminZona | null>(ADMIN_ZONAS[0]);

  const activas = ADMIN_ZONAS.filter((z) => z.estado === "activa").length;
  const onboarding = ADMIN_ZONAS.filter((z) => z.estado === "onboarding").length;
  const esperaTotal = ADMIN_ZONAS.reduce((s, z) => s + z.espera, 0);
  const busquedasSinResTotal = ADMIN_ZONAS.filter((z) => z.estado !== "activa").reduce((s, z) => s + z.busquedasSinResultado, 0);

  return (
    <>
      <TopBar
        title="Zonas"
        right={
          <>
            <Btn>Exportar reporte</Btn>
            <Btn variant="primary">Activar nueva zona</Btn>
          </>
        }
      />

      <div className="flex flex-1 gap-3.5 overflow-hidden p-5">
        <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto">
          <div className="grid grid-cols-4 gap-2.5">
            <Kpi label="Zonas activas" value={String(activas)} sub="Chapinero" />
            <Kpi label="En onboarding" value={String(onboarding)} sub="Usaquén" />
            <Kpi label="Lista de espera total" value={String(esperaTotal)} deltaTone="neutral" />
            <Kpi label="Búsquedas sin resultado" value={busquedasSinResTotal.toLocaleString("es-CO")} sub="Zonas inactivas, este mes" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {ADMIN_ZONAS.map((z) => {
              const tone = ESTADO_TONE[z.estado];
              return (
                <button
                  key={z.id}
                  onClick={() => setSel(z)}
                  className="rounded-xl border p-3.5 text-left transition-colors"
                  style={{ borderColor: sel?.id === z.id ? "#C8870A" : "var(--color-border-tertiary)", background: sel?.id === z.id ? "#FFFBEB" : "white" }}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-sm font-medium">{z.nombre}</span>
                    <span className="rounded-full px-2 py-0.5 text-[10px]" style={tone}>{tone.label}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                    <span>{z.anfitriones} anfitriones</span>
                    <span>{z.comensales.toLocaleString("es-CO")} comensales</span>
                    <span>{z.espera} en espera</span>
                  </div>
                </button>
              );
            })}
          </div>

          <Card title="Heatmap — búsquedas sin resultado">
            <div className="grid grid-cols-4 gap-2">
              {ADMIN_ZONAS.filter((z) => z.busquedasSinResultado > 0).map((z) => (
                <div key={z.id} className="rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
                  <div className="text-[11px] font-medium">{z.nombre}</div>
                  <div className="mt-0.5 text-sm font-medium" style={{ color: "#991B1B" }}>{z.busquedasSinResultado}</div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full" style={{ background: "var(--color-border-tertiary)" }}>
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, (z.busquedasSinResultado / 1500) * 100)}%`, background: "#EF4444" }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {sel && (
          <div className="w-[300px] flex-shrink-0 overflow-y-auto border-l bg-white p-4" style={{ borderColor: "var(--color-border-tertiary)" }}>
            <div className="mb-3 flex items-start justify-between">
              <div>
                <div className="font-medium">{sel.nombre}</div>
                <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{ESTADO_TONE[sel.estado].label} · {sel.activacion}</div>
              </div>
              <button onClick={() => setSel(null)} className="text-xs" style={{ color: "var(--color-text-secondary)" }}>✕</button>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Anfitriones</div>
                <div className="text-sm font-medium">{sel.anfitriones} / {sel.meta}</div>
              </div>
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Comensales</div>
                <div className="text-sm font-medium">{sel.comensales.toLocaleString("es-CO")}</div>
              </div>
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Búsquedas sin resultado</div>
                <div className="text-sm font-medium">{sel.busquedasSinResultado}</div>
              </div>
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>En lista de espera</div>
                <div className="text-sm font-medium">{sel.espera}</div>
              </div>
            </div>

            {sel.ingresos > 0 && (
              <div className="mb-3 flex flex-col gap-1.5 text-[11px]">
                <Row label="Ingresos" value={fmt(sel.ingresos)} />
                <Row label="Calificación" value={`${sel.rating} ⭐`} />
              </div>
            )}

            <div className="mb-3">
              <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>Criterios de activación</div>
              <div className="flex flex-col gap-1">
                {sel.criterios.map((c) => (
                  <div key={c.label} className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <span style={{ color: c.ok ? "#22C55E" : "var(--color-border-tertiary)" }}>{c.ok ? "✓" : "○"}</span>
                      {c.label}
                    </span>
                    <span style={{ color: "var(--color-text-secondary)" }}>{c.val}</span>
                  </div>
                ))}
              </div>
            </div>

            {sel.equipo.length > 0 && (
              <div className="mb-3">
                <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>Equipo asignado</div>
                <div className="flex gap-1.5">
                  {sel.equipo.map((e) => (
                    <div key={e} className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-medium text-white" style={{ background: "#C8870A" }}>{e}</div>
                  ))}
                </div>
              </div>
            )}

            {sel.listaEspera.length > 0 && (
              <div className="mb-3">
                <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>Lista de espera</div>
                <div className="flex flex-col gap-1">
                  {sel.listaEspera.map((n) => (
                    <div key={n} className="flex items-center justify-between rounded-lg p-2 text-[11px]" style={{ background: "var(--color-background-secondary)" }}>
                      {n}
                      <span className="rounded-full px-1.5 py-0.5 text-[10px]" style={{ background: "#FFFBEB", color: "#92400E" }}>Esperando</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              {sel.estado === "activa" && (
                <>
                  <Btn className="w-full justify-center">Ver anfitriones</Btn>
                  <Btn className="w-full justify-center">Ver métricas completas</Btn>
                </>
              )}
              {sel.estado === "onboarding" && (
                <>
                  <Btn variant="primary" className="w-full justify-center">Lanzar zona ahora</Btn>
                  <Btn className="w-full justify-center">Asignar equipo</Btn>
                  <Btn className="w-full justify-center">Notificar lista de espera</Btn>
                </>
              )}
              {(sel.estado === "planeacion" || sel.estado === "futura") && (
                <>
                  <Btn variant="primary" className="w-full justify-center">Iniciar onboarding</Btn>
                  <Btn className="w-full justify-center">Asignar equipo</Btn>
                  <Btn className="w-full justify-center">Notificar lista de espera ({sel.espera})</Btn>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b py-1.5 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
      <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
