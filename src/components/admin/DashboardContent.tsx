"use client";

import { IconAlertTriangle, IconShieldX, IconUserPlus } from "@tabler/icons-react";
import Link from "next/link";
import { TopBar } from "@/components/admin/TopBar";
import { Card, Kpi, MiniBar, PlanBadge, StatusDot } from "@/components/admin/ui";
import { ADMIN_ANFITRIONES } from "@/lib/admin-mock-data";

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

export function DashboardContent() {
  const recientes = ADMIN_ANFITRIONES.slice(0, 5);
  const porPlan = {
    gratuito: ADMIN_ANFITRIONES.filter((a) => a.plan === "gratuito").length,
    basico: ADMIN_ANFITRIONES.filter((a) => a.plan === "basico").length,
    estandar: ADMIN_ANFITRIONES.filter((a) => a.plan === "estandar").length,
    pro: ADMIN_ANFITRIONES.filter((a) => a.plan === "pro").length,
  };
  const total = ADMIN_ANFITRIONES.length;

  return (
    <>
      <TopBar title="Dashboard — Chapinero" right={<span className="rounded-full border px-2.5 py-1 text-[10px]" style={{ borderColor: "#FCD34D", background: "#FFFBEB", color: "#92400E" }}>⚠ 3 alertas</span>} />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
        <div className="grid grid-cols-4 gap-2.5">
          <Kpi label="Anfitriones activos" value="187" delta="↑ +23 esta semana" />
          <Kpi label="Comensales registrados" value="4.320" delta="↑ +341 esta semana" />
          <Kpi label="MRR estimado mes 3" value="$16.2M" sub="COP · cuando inicien cobros" />
          <Kpi label="Comisiones acumuladas" value="$3.8M" delta="↑ +$420K hoy" />
        </div>

        <div className="grid grid-cols-[1.4fr_1fr] gap-3.5">
          <Card title="Anfitriones recientes" action={<Link href="/admin/anfitriones" className="text-[11px]" style={{ color: "#C8870A" }}>Ver todos ↗</Link>}>
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="text-left" style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  {["Establecimiento", "Plan", "Estado", "Ventas hoy"].map((h) => (
                    <th key={h} className="pb-2 pr-2 text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recientes.map((a) => (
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
                      <StatusDot tone={a.estado} />
                      {a.estado[0].toUpperCase() + a.estado.slice(1)}
                    </td>
                    <td className="py-2 pr-2 font-medium">{fmt(Math.round(a.ventasMes / 22))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <div className="flex flex-col gap-3.5">
            <Card title="Alertas del sistema">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-start gap-2 rounded-lg p-2 text-[11px]" style={{ background: "#FFFBEB", border: "0.5px solid #FCD34D", color: "#78350F" }}>
                  <IconAlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
                  Café Lourdes lleva 8 días sin pago. Suspensión en 2 días.
                </div>
                <div className="flex items-start gap-2 rounded-lg p-2 text-[11px]" style={{ background: "#FEF2F2", border: "0.5px solid #FECACA", color: "#7F1D1D" }}>
                  <IconShieldX size={14} className="mt-0.5 flex-shrink-0" />
                  Reporte de bypass: Pizzería Nápoles (2da vez). Revisar.
                </div>
                <div className="flex items-start gap-2 rounded-lg p-2 text-[11px]" style={{ background: "#EFF6FF", border: "0.5px solid #BFDBFE", color: "#1E3A5F" }}>
                  <IconUserPlus size={14} className="mt-0.5 flex-shrink-0" />
                  12 anfitriones nuevos pendientes de aprobación de perfil.
                </div>
              </div>
            </Card>

            <Card title="Anfitriones por plan">
              <div className="flex flex-col gap-2">
                <MiniBar label="Básico" value={String(porPlan.basico)} pct={(porPlan.basico / total) * 100} color="#9CA3AF" />
                <MiniBar label="Estándar" value={String(porPlan.estandar)} pct={(porPlan.estandar / total) * 100} color="#3B82F6" />
                <MiniBar label="Pro" value={String(porPlan.pro)} pct={(porPlan.pro / total) * 100} color="#C8870A" />
                <MiniBar label="Gratuito" value={String(porPlan.gratuito)} pct={(porPlan.gratuito / total) * 100} color="#6EE7B7" />
              </div>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3.5">
          <Card title="Anfitriones por zona">
            <div className="grid grid-cols-2 gap-1.5">
              {[["Zona G", 62], ["Carrera 13", 48], ["Park Way", 31], ["Chapinero Alto", 27], ["NQS", 19]].map(([name, count]) => (
                <div key={name as string} className="flex items-center justify-between rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                  <span className="text-[11px] font-medium">{name}</span>
                  <span className="text-xs font-medium" style={{ color: "#C8870A" }}>{count}</span>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-lg p-2" style={{ border: "0.5px dashed var(--color-border-tertiary)" }}>
                <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>Otras</span>
                <span className="text-xs" style={{ color: "var(--color-text-secondary)" }}>—</span>
              </div>
            </div>
          </Card>

          <Card title="Comensales" action={<Link href="/admin/comensales" className="text-[11px]" style={{ color: "#C8870A" }}>Ver todos ↗</Link>}>
            <div className="flex flex-col gap-2">
              <MiniBar label="Gratuitos" value="4.018" pct={93} color="#6EE7B7" />
              <MiniBar label="Premium" value="302" pct={7} color="#C8870A" />
              <MiniBar label="Activos/sem" value="2.630" pct={61} color="#93C5FD" />
            </div>
            <div className="mt-3 border-t pt-2.5 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)" }}>
              Conversión gratis → Premium: <strong>7%</strong> · Meta: 8%
            </div>
          </Card>

          <Card title="Finanzas hoy" action={<Link href="/admin/finanzas" className="text-[11px]" style={{ color: "#C8870A" }}>Ver detalle ↗</Link>}>
            <div className="flex flex-col gap-1.5 text-xs">
              {[
                ["Ventas plataforma", "$8.420.000", undefined],
                ["Comisiones ganadas", "$421.000", "#166534"],
                ["Transferido anfitriones", "$7.999.000", undefined],
                ["Premium comensales", "$2.989.800", "#166534"],
              ].map(([label, val, color]) => (
                <div key={label} className="flex items-center justify-between border-b py-1.5 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
                  <span className="font-medium" style={color ? { color } : undefined}>{val}</span>
                </div>
              ))}
            </div>
            <div className="mt-2.5 rounded-lg p-2 text-center text-[11px]" style={{ background: "var(--color-background-secondary)" }}>
              Mensualidades activas: <strong>$0</strong> · Inician mes 3
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
