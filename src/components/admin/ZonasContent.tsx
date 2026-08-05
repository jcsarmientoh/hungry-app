"use client";

import { IconInfoCircle } from "@tabler/icons-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Kpi } from "@/components/admin/ui";
import type { AdminZona } from "@/lib/queries-admin";
import { cambiarEstadoZona } from "@/lib/queries-admin-client";

const ESTADO_TONE: Record<string, { background: string; color: string; label: string }> = {
  activa: { background: "#F0FDF4", color: "#166534", label: "Activa" },
  onboarding: { background: "#FFFBEB", color: "#92400E", label: "Onboarding" },
  planeacion: { background: "#EFF6FF", color: "#1E40AF", label: "Planeación" },
  futura: { background: "#F3F4F6", color: "#6B7280", label: "Futura" },
};

export function ZonasContent({ zonas }: { zonas: AdminZona[] }) {
  const router = useRouter();
  const [selId, setSelId] = useState<string | null>(zonas[0]?.id ?? null);
  const [procesando, setProcesando] = useState(false);

  const sel = zonas.find((z) => z.id === selId) ?? null;
  const activas = zonas.filter((z) => z.estado === "activa").length;
  const onboarding = zonas.filter((z) => z.estado === "onboarding").length;
  const totalAnfitriones = zonas.reduce((s, z) => s + z.anfitriones, 0);

  async function cambiarEstado(nuevo: string) {
    if (!sel) return;
    setProcesando(true);
    await cambiarEstadoZona(sel.id, nuevo, sel.nombre);
    setProcesando(false);
    router.refresh();
  }

  return (
    <>
      <TopBar title="Zonas" right={<Btn variant="primary">Activar nueva zona</Btn>} />

      <div className="flex flex-1 gap-3.5 overflow-hidden p-5">
        <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto">
          <div className="flex items-center gap-2 rounded-xl border p-2.5 text-[11px]" style={{ background: "#EFF6FF", borderColor: "#BFDBFE", color: "#1E3A5F" }}>
            <IconInfoCircle size={14} className="flex-shrink-0" />
            Comensales por zona, ingresos, criterios de activación, equipo asignado y lista de espera son ilustrativos — solo el estado y el conteo de anfitriones son datos reales hoy.
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <Kpi label="Zonas activas" value={String(activas)} deltaTone="neutral" />
            <Kpi label="En onboarding" value={String(onboarding)} deltaTone="neutral" />
            <Kpi label="Anfitriones totales" value={String(totalAnfitriones)} deltaTone="neutral" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {zonas.map((z) => {
              const tone = ESTADO_TONE[z.estado] ?? ESTADO_TONE.futura;
              return (
                <button
                  key={z.id}
                  onClick={() => setSelId(z.id)}
                  className="rounded-xl border p-3.5 text-left transition-colors"
                  style={{ borderColor: selId === z.id ? "#C8870A" : "var(--color-border-tertiary)", background: selId === z.id ? "#FFFBEB" : "white" }}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-sm font-medium">{z.nombre}</span>
                    <span className="rounded-full px-2 py-0.5 text-[10px]" style={tone}>{tone.label}</span>
                  </div>
                  <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                    {z.anfitriones} de {z.metaAnfitriones} anfitriones
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {sel && (
          <div className="w-[280px] flex-shrink-0 overflow-y-auto border-l bg-white p-4" style={{ borderColor: "var(--color-border-tertiary)" }}>
            <div className="mb-3 flex items-start justify-between">
              <div>
                <div className="font-medium">{sel.nombre}</div>
                <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{(ESTADO_TONE[sel.estado] ?? ESTADO_TONE.futura).label}</div>
              </div>
              <button onClick={() => setSelId(null)} className="text-xs" style={{ color: "var(--color-text-secondary)" }}>✕</button>
            </div>

            <div className="mb-4 rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
              <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Anfitriones</div>
              <div className="text-lg font-medium">{sel.anfitriones} <span className="text-xs font-normal" style={{ color: "var(--color-text-secondary)" }}>/ {sel.metaAnfitriones}</span></div>
            </div>

            <div className="flex flex-col gap-1.5">
              {sel.estado === "onboarding" && (
                <Btn variant="primary" className="w-full justify-center" disabled={procesando} onClick={() => cambiarEstado("activa")}>Lanzar zona ahora</Btn>
              )}
              {(sel.estado === "planeacion" || sel.estado === "futura") && (
                <Btn variant="primary" className="w-full justify-center" disabled={procesando} onClick={() => cambiarEstado("onboarding")}>Iniciar onboarding</Btn>
              )}
              {sel.estado === "activa" && (
                <p className="text-center text-[11px]" style={{ color: "var(--color-text-secondary)" }}>Zona ya activa.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
