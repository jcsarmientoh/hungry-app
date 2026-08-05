"use client";

import { IconInfoCircle, IconShieldX } from "@tabler/icons-react";
import Link from "next/link";
import { TopBar } from "@/components/admin/TopBar";
import { Card, Kpi, MiniBar, PlanBadge } from "@/components/admin/ui";
import type { AdminAnfitrion, KpisDashboard } from "@/lib/queries-admin";

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

const PLAN_COLOR: Record<string, string> = { gratuito: "#6EE7B7", basico: "#9CA3AF", estandar: "#3B82F6", pro: "#C8870A" };
const PLAN_LABEL: Record<string, string> = { gratuito: "Gratuito", basico: "Básico", estandar: "Estándar", pro: "Pro" };

export function DashboardContent({ kpis, recientes }: { kpis: KpisDashboard; recientes: AdminAnfitrion[] }) {
  const totalPorPlan = Object.values(kpis.porPlan).reduce((s, n) => s + n, 0) || 1;
  const totalComensales = kpis.comensalesRegistrados || 1;

  return (
    <>
      <TopBar
        title="Dashboard"
        right={
          kpis.anfitrionesSuspendidos > 0 ? (
            <span className="rounded-full border px-2.5 py-1 text-[10px]" style={{ borderColor: "#FCD34D", background: "#FFFBEB", color: "#92400E" }}>
              ⚠ {kpis.anfitrionesSuspendidos} suspendido{kpis.anfitrionesSuspendidos === 1 ? "" : "s"}
            </span>
          ) : undefined
        }
      />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
        <div className="grid grid-cols-4 gap-2.5">
          <Kpi label="Anfitriones activos" value={String(kpis.anfitrionesActivos)} deltaTone="neutral" />
          <Kpi label="Comensales registrados" value={String(kpis.comensalesRegistrados)} deltaTone="neutral" />
          <Kpi label="Ventas hoy" value={fmt(kpis.ventasHoy)} deltaTone="neutral" />
          <Kpi label="Comisiones acumuladas" value={fmt(kpis.comisionesAcumuladas)} sub={`${fmt(kpis.comisionesHoy)} hoy`} />
        </div>

        <div className="grid grid-cols-[1.4fr_1fr] gap-3.5">
          <Card title="Anfitriones recientes" action={<Link href="/admin/anfitriones" className="text-[11px]" style={{ color: "#C8870A" }}>Ver todos ↗</Link>}>
            {recientes.length === 0 ? (
              <p className="py-6 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>Sin anfitriones registrados todavía.</p>
            ) : (
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="text-left" style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    {["Establecimiento", "Plan", "Estado", "Ventas mes"].map((h) => (
                      <th key={h} className="pb-2 pr-2 text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recientes.slice(0, 5).map((a) => (
                    <tr key={a.id} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                      <td className="py-2 pr-2">
                        <div className="font-medium">{a.nombre}</div>
                        <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                          {a.tipo} · {a.zona}
                        </div>
                      </td>
                      <td className="py-2 pr-2">
                        <PlanBadge plan={a.plan} />
                      </td>
                      <td className="py-2 pr-2">
                        <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full" style={{ background: a.activo ? "#22C55E" : "#EF4444" }} />
                        {a.activo ? "Activo" : "Suspendido"}
                      </td>
                      <td className="py-2 pr-2 font-medium">{fmt(a.ventasMes)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          <div className="flex flex-col gap-3.5">
            <Card title="Alertas del sistema">
              {kpis.anfitrionesSuspendidos === 0 ? (
                <div className="flex items-center gap-2 rounded-lg p-2 text-[11px]" style={{ background: "#F0FDF4", color: "#166534" }}>
                  <IconInfoCircle size={14} className="flex-shrink-0" />
                  Sin alertas — ningún anfitrión suspendido.
                </div>
              ) : (
                <div className="flex items-start gap-2 rounded-lg p-2 text-[11px]" style={{ background: "#FEF2F2", border: "0.5px solid #FECACA", color: "#7F1D1D" }}>
                  <IconShieldX size={14} className="mt-0.5 flex-shrink-0" />
                  {kpis.anfitrionesSuspendidos} anfitrión{kpis.anfitrionesSuspendidos === 1 ? "" : "es"} suspendido{kpis.anfitrionesSuspendidos === 1 ? "" : "s"} por sanciones. <Link href="/admin/anfitriones" className="font-medium underline">Revisar</Link>
                </div>
              )}
            </Card>

            <Card title="Anfitriones por plan">
              <div className="flex flex-col gap-2">
                {Object.entries(kpis.porPlan).map(([plan, count]) => (
                  <MiniBar key={plan} label={PLAN_LABEL[plan]} value={String(count)} pct={(count / totalPorPlan) * 100} color={PLAN_COLOR[plan]} />
                ))}
              </div>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <Card title="Anfitriones por zona">
            {kpis.porZona.length === 0 ? (
              <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>Sin datos todavía.</p>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                {kpis.porZona.map((z) => (
                  <div key={z.nombre} className="flex items-center justify-between rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                    <span className="text-[11px] font-medium">{z.nombre}</span>
                    <span className="text-xs font-medium" style={{ color: "#C8870A" }}>{z.count}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Comensales" action={<Link href="/admin/comensales" className="text-[11px]" style={{ color: "#C8870A" }}>Ver todos ↗</Link>}>
            <div className="flex flex-col gap-2">
              <MiniBar label="Gratuitos" value={String(kpis.comensalesRegistrados - kpis.comensalesPremium)} pct={((kpis.comensalesRegistrados - kpis.comensalesPremium) / totalComensales) * 100} color="#6EE7B7" />
              <MiniBar label="Premium" value={String(kpis.comensalesPremium)} pct={(kpis.comensalesPremium / totalComensales) * 100} color="#C8870A" />
            </div>
            <div className="mt-3 border-t pt-2.5 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)" }}>
              Conversión gratis → Premium: <strong>{kpis.comensalesRegistrados ? Math.round((kpis.comensalesPremium / kpis.comensalesRegistrados) * 100) : 0}%</strong>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
