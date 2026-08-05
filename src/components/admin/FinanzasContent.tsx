"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, HorizTabs, Kpi } from "@/components/admin/ui";
import type { AdminTransaccion } from "@/lib/queries-admin";
import { marcarTransferidas } from "@/lib/queries-admin-client";

type Tab = "todas" | "confirmadas" | "pendientes" | "transferidas";

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

const ESTADO_TONE: Record<string, { background: string; color: string; label: string }> = {
  confirmada: { background: "#F0FDF4", color: "#166534", label: "Confirmada" },
  pendiente: { background: "#FFF7ED", color: "#92400E", label: "Pendiente" },
  expirada: { background: "#F3F4F6", color: "#6B7280", label: "Expirada" },
  reportada: { background: "#FEF2F2", color: "#991B1B", label: "Reportada" },
};

export function FinanzasContent({
  transacciones,
  resumen,
  ingresosSemana,
}: {
  transacciones: AdminTransaccion[];
  resumen: { ventasTotal: number; comisionesTotal: number; transferido: number; pendiente: number };
  ingresosSemana: { semana: string; comisiones: number; enCurso: boolean }[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("todas");
  const [transfiriendo, setTransfiriendo] = useState(false);

  const filtradas = useMemo(() => {
    return transacciones.filter((t) => {
      if (tab === "confirmadas" && t.estado !== "confirmada") return false;
      if (tab === "pendientes" && (t.estado !== "confirmada" || t.transferido)) return false;
      if (tab === "transferidas" && !t.transferido) return false;
      return true;
    });
  }, [transacciones, tab]);

  const pendientesIds = transacciones.filter((t) => t.estado === "confirmada" && !t.transferido).map((t) => t.id);
  const maxSemana = Math.max(1, ...ingresosSemana.map((s) => s.comisiones));

  async function onTransferirPendientes() {
    if (pendientesIds.length === 0) return;
    setTransfiriendo(true);
    await marcarTransferidas(pendientesIds);
    setTransfiriendo(false);
    router.refresh();
  }

  return (
    <>
      <TopBar
        title="Finanzas"
        right={
          <>
            <Btn>Exportar</Btn>
            <Btn variant="primary" disabled={transfiriendo || pendientesIds.length === 0} onClick={onTransferirPendientes}>
              Transferir pendientes {pendientesIds.length > 0 && `(${pendientesIds.length})`}
            </Btn>
          </>
        }
      />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
        <div className="grid grid-cols-4 gap-2.5">
          <Kpi label="Ventas del mes" value={fmt(resumen.ventasTotal)} deltaTone="neutral" />
          <Kpi label="Comisiones del mes" value={fmt(resumen.comisionesTotal)} deltaTone="neutral" />
          <Kpi label="Ya transferido" value={fmt(resumen.transferido)} deltaTone="neutral" />
          <Kpi label="Pendiente de transferir" value={fmt(resumen.pendiente)} deltaTone={resumen.pendiente > 0 ? "down" : "neutral"} />
        </div>

        <div className="grid grid-cols-[1.4fr_1fr] gap-3.5">
          <Card title="Comisiones por semana">
            <div className="flex h-32 items-end gap-3">
              {ingresosSemana.map((s) => {
                const h = (s.comisiones / maxSemana) * 100;
                return (
                  <div key={s.semana} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex w-full flex-1 flex-col justify-end" style={{ height: "100%" }}>
                      <div className="w-full rounded-t-md" style={{ height: `${h}%`, background: "#C8870A", opacity: s.enCurso ? 0.6 : 1 }} />
                    </div>
                    <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>{s.semana}{s.enCurso ? " (en curso)" : ""}</span>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card title="Resumen del mes">
            <div className="flex flex-col gap-1.5 text-xs">
              <Row label="Ventas totales" value={fmt(resumen.ventasTotal)} />
              <Row label="Comisiones ganadas" value={fmt(resumen.comisionesTotal)} color="#166534" />
              <Row label="Transferido a anfitriones" value={fmt(resumen.transferido)} />
              <Row label="Pendiente de transferir" value={fmt(resumen.pendiente)} color={resumen.pendiente > 0 ? "#92400E" : undefined} />
            </div>
          </Card>
        </div>

        <HorizTabs
          tabs={[
            { id: "todas", label: "Todas" },
            { id: "confirmadas", label: "Confirmadas" },
            { id: "pendientes", label: "Por transferir" },
            { id: "transferidas", label: "Transferidas" },
          ]}
          active={tab}
          onChange={setTab}
        />

        <Card>
          {filtradas.length === 0 ? (
            <p className="py-8 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>Sin transacciones que coincidan.</p>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="text-left" style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  {["Fecha/Hora", "Promo", "Establecimiento", "Venta", "Comisión", "Transferido", "Estado"].map((h) => (
                    <th key={h} className="pb-2 pr-2 text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtradas.map((t) => (
                  <tr key={t.id} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    <td className="py-2 pr-2" style={{ color: "var(--color-text-secondary)" }}>{t.fechaHora}</td>
                    <td className="py-2 pr-2">{t.desc}</td>
                    <td className="py-2 pr-2">{t.contraparte}</td>
                    <td className="py-2 pr-2 font-medium">{fmt(t.venta)}</td>
                    <td className="py-2 pr-2 font-medium" style={{ color: "#166534" }}>{fmt(t.comision)}</td>
                    <td className="py-2 pr-2">{t.transferido ? "✓" : "—"}</td>
                    <td className="py-2 pr-2">
                      <span className="rounded-full px-2 py-0.5 text-[10px]" style={ESTADO_TONE[t.estado]}>
                        {ESTADO_TONE[t.estado]?.label ?? t.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </>
  );
}

function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex items-center justify-between border-b py-1.5 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
      <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
      <span className="font-medium" style={color ? { color } : undefined}>{value}</span>
    </div>
  );
}
