"use client";

import { useMemo, useState } from "react";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, HorizTabs, Kpi, Select } from "@/components/admin/ui";
import { ADMIN_INGRESOS_SEMANA, ADMIN_TRANSACCIONES, type AdminTransaccion } from "@/lib/admin-mock-data";

type Tab = "todas" | "comisiones" | "premium" | "transferencias" | "pendientes";

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

const TIPO_LABEL: Record<string, string> = { comision: "Comisión", premium: "Premium", transferencia: "Transferencia", mensualidad: "Mensualidad" };
const ESTADO_TONE: Record<string, { background: string; color: string }> = {
  completado: { background: "#F0FDF4", color: "#166534" },
  pendiente: { background: "#FFF7ED", color: "#92400E" },
  fallido: { background: "#FEF2F2", color: "#991B1B" },
};

export function FinanzasContent() {
  const [tab, setTab] = useState<Tab>("todas");
  const [mes, setMes] = useState("mayo");

  const filtradas = useMemo(() => {
    return ADMIN_TRANSACCIONES.filter((t: AdminTransaccion) => {
      if (tab === "comisiones" && t.tipo !== "comision") return false;
      if (tab === "premium" && t.tipo !== "premium") return false;
      if (tab === "transferencias" && t.tipo !== "transferencia") return false;
      if (tab === "pendientes" && t.estado !== "pendiente") return false;
      return true;
    });
  }, [tab]);

  const maxSemana = Math.max(...ADMIN_INGRESOS_SEMANA.map((s) => s.comisiones + s.premium + s.mensualidades));

  return (
    <>
      <TopBar
        title="Finanzas"
        right={
          <>
            <Select value={mes} onChange={setMes} options={[{ value: "mayo", label: "Mayo 2025" }, { value: "abril", label: "Abril 2025" }, { value: "marzo", label: "Marzo 2025" }]} />
            <Btn>Exportar</Btn>
            <Btn variant="primary">Transferir pendientes</Btn>
          </>
        }
      />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
        <div className="grid grid-cols-4 gap-2.5">
          <Kpi label="Ingresos totales mayo" value="$9.8M" delta="↑ +$2.1M vs abril" />
          <Kpi label="Comisiones sobre ventas" value="$6.8M" deltaTone="neutral" />
          <Kpi label="Premium comensales" value="$2.9M" deltaTone="neutral" />
          <Kpi label="MRR proyectado mes 3" value="$106M" sub="Cuando inicien mensualidades" />
        </div>

        <div className="rounded-xl border p-2.5 text-[11px]" style={{ background: "#EFF6FF", borderColor: "#BFDBFE", color: "#1E3A5F" }}>
          Las mensualidades de anfitriones inician en el mes 3 (julio 2025) — hoy el ingreso viene de comisiones y Premium.
        </div>

        <div className="grid grid-cols-[1.4fr_1fr] gap-3.5">
          <Card title="Ingresos por semana">
            <div className="flex h-32 items-end gap-3">
              {ADMIN_INGRESOS_SEMANA.map((s) => {
                const total = s.comisiones + s.premium + s.mensualidades;
                const h = (total / maxSemana) * 100;
                return (
                  <div key={s.semana} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex w-full flex-1 flex-col justify-end overflow-hidden rounded-t-md" style={{ height: "100%" }}>
                      <div className="w-full" style={{ height: `${h}%`, opacity: s.enCurso ? 0.6 : 1 }}>
                        <div className="h-full w-full" style={{ background: "linear-gradient(to top, #C8870A 0%, #C8870A " + (s.comisiones / total) * 100 + "%, #3B82F6 " + (s.comisiones / total) * 100 + "%, #3B82F6 100%)" }} />
                      </div>
                    </div>
                    <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>{s.semana}{s.enCurso ? " (en curso)" : ""}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-2.5 flex gap-3 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
              <span><span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: "#C8870A" }} />Comisiones</span>
              <span><span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: "#3B82F6" }} />Premium</span>
            </div>
          </Card>

          <Card title="Desglose de ingresos">
            <div className="flex flex-col gap-1.5 text-xs">
              {[
                ["Comisiones ventas", "$6.800.000 · 69%", undefined],
                ["Premium comensales", "$2.989.800 · 31%", "#166534"],
                ["Mensualidades anfitrión", "$0 · Mes 3", undefined],
                ["Total mayo", "$9.789.800", undefined],
                ["Transferido a anfitriones", "-$7.999.000", "#991B1B"],
                ["Pendiente de transferir hoy", "$14.560", "#92400E"],
              ].map(([label, val, color]) => (
                <div key={label} className="flex items-center justify-between border-b py-1.5 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
                  <span className="font-medium" style={color ? { color } : undefined}>{val}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <HorizTabs
          tabs={[
            { id: "todas", label: "Todas" },
            { id: "comisiones", label: "Comisiones" },
            { id: "premium", label: "Premium" },
            { id: "transferencias", label: "Transferencias" },
            { id: "pendientes", label: "Pendientes" },
          ]}
          active={tab}
          onChange={setTab}
        />

        <Card>
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="text-left" style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                {["Fecha/Hora", "Descripción", "Tipo", "Anfitrión/Comensal", "Venta", "Comisión BB", "Transferido", "Estado"].map((h) => (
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
                  <td className="py-2 pr-2">{TIPO_LABEL[t.tipo]}</td>
                  <td className="py-2 pr-2">{t.contraparte}</td>
                  <td className="py-2 pr-2 font-medium">{t.venta > 0 ? fmt(t.venta) : "—"}</td>
                  <td className="py-2 pr-2 font-medium" style={{ color: "#166534" }}>{t.comision > 0 ? fmt(t.comision) : "—"}</td>
                  <td className="py-2 pr-2">{t.transferido > 0 ? fmt(t.transferido) : "—"}</td>
                  <td className="py-2 pr-2">
                    <span className="rounded-full px-2 py-0.5 text-[10px]" style={ESTADO_TONE[t.estado]}>
                      {t.estado[0].toUpperCase() + t.estado.slice(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-3 text-center text-[11px]" style={{ color: "var(--color-text-secondary)" }}>Página 1 de 48</div>
        </Card>
      </div>
    </>
  );
}
