"use client";

import { useMemo, useState, type ReactNode } from "react";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, PlanBadge, SearchInput, Select, StatusDot } from "@/components/admin/ui";
import { ADMIN_ANFITRIONES, type AdminAnfitrion } from "@/lib/admin-mock-data";

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

const ESTADO_LABEL: Record<string, string> = { activo: "Activo", moroso: "Moroso", suspension: "Suspendido", trial: "Trial" };

export function AnfitrionesContent() {
  const [q, setQ] = useState("");
  const [plan, setPlan] = useState<"todos" | AdminAnfitrion["plan"]>("todos");
  const [estado, setEstado] = useState<"todos" | AdminAnfitrion["estado"]>("todos");
  const [sel, setSel] = useState<AdminAnfitrion | null>(null);

  const filtrados = useMemo(() => {
    return ADMIN_ANFITRIONES.filter((a) => {
      if (plan !== "todos" && a.plan !== plan) return false;
      if (estado !== "todos" && a.estado !== estado) return false;
      if (q && !`${a.nombre} ${a.zona} ${a.subdominio}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [q, plan, estado]);

  return (
    <>
      <TopBar
        title="Anfitriones"
        right={
          <>
            <Btn>Exportar</Btn>
            <Btn variant="primary">Nuevo anfitrión</Btn>
          </>
        }
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
          <div className="flex items-center gap-2 rounded-xl border p-2.5 text-[11px]" style={{ background: "#EFF6FF", borderColor: "#BFDBFE", color: "#1E3A5F" }}>
            12 perfiles pendientes de aprobación · <button className="font-medium underline">Revisar</button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SearchInput value={q} onChange={setQ} placeholder="Buscar por nombre, zona o subdominio..." />
            <Select
              value={plan}
              onChange={setPlan}
              options={[
                { value: "todos", label: "Todos los planes" },
                { value: "gratuito", label: "Gratuito" },
                { value: "basico", label: "Básico" },
                { value: "estandar", label: "Estándar" },
                { value: "pro", label: "Pro" },
              ]}
            />
            <Select
              value={estado}
              onChange={setEstado}
              options={[
                { value: "todos", label: "Todos los estados" },
                { value: "activo", label: "Activo" },
                { value: "trial", label: "Trial" },
                { value: "moroso", label: "Moroso" },
                { value: "suspension", label: "Suspendido" },
              ]}
            />
            <span className="ml-auto text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
              {filtrados.length} de {ADMIN_ANFITRIONES.length}
            </span>
          </div>

          <Card>
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="text-left" style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  {["Establecimiento", "Zona", "Plan", "Estado", "Registro", "Ventas/mes", "Comisión", "Sanciones"].map((h) => (
                    <th key={h} className="pb-2 pr-2 text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => setSel(a)}
                    className="cursor-pointer"
                    style={{ borderBottom: "0.5px solid var(--color-border-tertiary)", background: sel?.id === a.id ? "#FFFBEB" : undefined }}
                  >
                    <td className="py-2 pr-2">
                      <div className="font-medium">{a.nombre}</div>
                      <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>{a.tipo}</div>
                    </td>
                    <td className="py-2 pr-2">{a.zona}</td>
                    <td className="py-2 pr-2"><PlanBadge plan={a.plan} /></td>
                    <td className="py-2 pr-2">
                      <StatusDot tone={a.estado} />
                      {ESTADO_LABEL[a.estado]}
                    </td>
                    <td className="py-2 pr-2" style={{ color: "var(--color-text-secondary)" }}>{a.registro}</td>
                    <td className="py-2 pr-2 font-medium">{fmt(a.ventasMes)}</td>
                    <td className="py-2 pr-2 font-medium" style={{ color: "#166534" }}>{fmt(a.comisionMes)}</td>
                    <td className="py-2 pr-2">
                      {a.sanciones.length > 0 ? (
                        <span className="rounded-full px-2 py-0.5 text-[10px]" style={{ background: "#FEF2F2", color: "#991B1B" }}>{a.sanciones.length}</span>
                      ) : (
                        <span style={{ color: "var(--color-text-secondary)" }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>

        {sel && (
          <div className="w-[300px] flex-shrink-0 overflow-y-auto border-l bg-white p-4" style={{ borderColor: "var(--color-border-tertiary)" }}>
            <div className="mb-3 flex items-start justify-between">
              <div>
                <div className="font-medium">{sel.nombre}</div>
                <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{sel.tipo} · {sel.zona}</div>
              </div>
              <button onClick={() => setSel(null)} className="text-xs" style={{ color: "var(--color-text-secondary)" }}>✕</button>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Ventas/mes</div>
                <div className="text-sm font-medium">{fmt(sel.ventasMes)}</div>
              </div>
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Promos activas</div>
                <div className="text-sm font-medium">{sel.promosActivas}</div>
              </div>
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Comisión/mes</div>
                <div className="text-sm font-medium" style={{ color: "#166534" }}>{fmt(sel.comisionMes)}</div>
              </div>
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Sanciones</div>
                <div className="text-sm font-medium">{sel.sanciones.length}</div>
              </div>
            </div>

            <div className="mb-3 flex flex-col gap-1.5 text-[11px]">
              <Row label="Plan" value={<PlanBadge plan={sel.plan} />} />
              <Row label="Estado" value={<>
                <StatusDot tone={sel.estado} />{ESTADO_LABEL[sel.estado]}
              </>} />
              <Row label="Registro" value={sel.registro} />
              <Row label="Subdominio" value={`${sel.subdominio}.hungry.app`} />
              {sel.trialHasta && <Row label="Trial gratis hasta" value={sel.trialHasta} />}
            </div>

            {sel.sanciones.length > 0 && (
              <div className="mb-3">
                <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>Historial de sanciones</div>
                <div className="flex flex-col gap-1.5">
                  {sel.sanciones.map((s, i) => (
                    <div key={i} className="rounded-lg p-2 text-[11px]" style={{ background: "#FEF2F2", color: "#7F1D1D" }}>
                      <div className="font-medium">{s.fecha} · {s.tipo}</div>
                      <div>{s.detalle}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Btn className="w-full justify-center">Ver perfil público</Btn>
              <Btn className="w-full justify-center">Aplicar advertencia</Btn>
              <Btn variant="danger" className="w-full justify-center">Suspender temporalmente</Btn>
              <Btn className="w-full justify-center">Contactar anfitrión</Btn>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b py-1.5 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
      <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
