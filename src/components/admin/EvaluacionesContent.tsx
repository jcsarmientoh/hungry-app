"use client";

import { useMemo, useState } from "react";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, HorizTabs, Kpi, MiniBar, SearchInput, Select } from "@/components/admin/ui";
import { ADMIN_EVALUACIONES, type AdminEvaluacion } from "@/lib/admin-mock-data";

type Tab = "todas" | "pendientes" | "reportadas" | "ocultas";

export function EvaluacionesContent() {
  const [evals, setEvals] = useState(ADMIN_EVALUACIONES);
  const [tab, setTab] = useState<Tab>("todas");
  const [q, setQ] = useState("");
  const [estrellas, setEstrellas] = useState<"todas" | string>("todas");
  const [tipo, setTipo] = useState<"todas" | AdminEvaluacion["tipo"]>("todas");

  const pendientes = evals.filter((e) => e.estado === "pendiente").length;
  const reportadas = evals.filter((e) => e.estado === "reportada").length;
  const ocultas = evals.filter((e) => e.estado === "oculta").length;

  const filtradas = useMemo(() => {
    return evals.filter((e) => {
      if (tab === "pendientes" && e.estado !== "pendiente") return false;
      if (tab === "reportadas" && e.estado !== "reportada") return false;
      if (tab === "ocultas" && e.estado !== "oculta") return false;
      if (estrellas !== "todas" && e.estrellas !== Number(estrellas)) return false;
      if (tipo !== "todas" && e.tipo !== tipo) return false;
      if (q && !`${e.lugar} ${e.autor}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [evals, tab, estrellas, tipo, q]);

  function setEstado(id: string, estado: AdminEvaluacion["estado"]) {
    setEvals((prev) => prev.map((e) => (e.id === id ? { ...e, estado } : e)));
  }

  const distribucion = [5, 4, 3, 2, 1].map((n) => ({
    n,
    count: evals.filter((e) => e.estrellas === n).length,
    pct: Math.round((evals.filter((e) => e.estrellas === n).length / evals.length) * 100),
  }));

  const porLugar = Array.from(new Set(evals.map((e) => e.lugar))).map((lugar) => {
    const rs = evals.filter((e) => e.lugar === lugar);
    return { lugar, avg: rs.reduce((s, r) => s + r.estrellas, 0) / rs.length, count: rs.length };
  });
  const mejores = [...porLugar].sort((a, b) => b.avg - a.avg).slice(0, 3);
  const peores = [...porLugar].sort((a, b) => a.avg - b.avg).slice(0, 3);

  return (
    <>
      <TopBar
        title="Evaluaciones"
        right={
          <>
            <Btn variant="primary">Aprobar pendientes ({pendientes})</Btn>
            <Btn>Exportar</Btn>
          </>
        }
      />

      <div className="flex flex-1 gap-3.5 overflow-hidden p-5">
        <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto">
          <div className="grid grid-cols-4 gap-2.5">
            <Kpi label="Total evaluaciones" value="1.847" delta="↑ +123 esta semana" />
            <Kpi label="Calificación promedio" value="4.3 ⭐" delta="↑ +0.2 vs mes anterior" />
            <Kpi label="Pendientes de revisión" value={String(pendientes)} deltaTone="neutral" />
            <Kpi label="Reportadas por anfitrión" value={String(reportadas)} deltaTone="neutral" />
          </div>

          <HorizTabs
            tabs={[
              { id: "todas", label: `Todas (${evals.length})` },
              { id: "pendientes", label: `Pendientes (${pendientes})` },
              { id: "reportadas", label: `Reportadas (${reportadas})` },
              { id: "ocultas", label: `Ocultas (${ocultas})` },
            ]}
            active={tab}
            onChange={setTab}
          />

          <div className="flex flex-wrap items-center gap-2">
            <SearchInput value={q} onChange={setQ} placeholder="Buscar establecimiento o comensal..." />
            <Select value={estrellas} onChange={setEstrellas} options={[{ value: "todas", label: "Todas las estrellas" }, ...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} ⭐` }))]} />
            <Select value={tipo} onChange={setTipo} options={[{ value: "todas", label: "Todos los tipos" }, { value: "verificada", label: "Verificada" }, { value: "organica", label: "Orgánica" }]} />
          </div>

          <div className="flex flex-col gap-2.5">
            {filtradas.map((e) => (
              <Card key={e.id}>
                <div className="mb-1.5 flex items-start justify-between">
                  <div>
                    <div className="text-sm font-medium">{"⭐".repeat(e.estrellas)}</div>
                    <div className="mt-0.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                      {e.autor} · {e.lugar} · {e.fecha}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <span className="rounded-full px-2 py-0.5 text-[10px]" style={e.tipo === "verificada" ? { background: "#F0FDF4", color: "#166534" } : { background: "#F3F4F6", color: "#374151" }}>
                      {e.tipo === "verificada" ? "Verificada" : "Orgánica"}
                    </span>
                  </div>
                </div>
                <p className="mb-2 text-xs">{e.texto}</p>
                <div className="flex gap-1.5">
                  {e.estado === "pendiente" && (
                    <>
                      <Btn variant="primary" onClick={() => setEstado(e.id, "publicada")}>Aprobar</Btn>
                      <Btn variant="danger" onClick={() => setEstado(e.id, "oculta")}>Rechazar</Btn>
                    </>
                  )}
                  {e.estado === "reportada" && (
                    <>
                      <Btn onClick={() => setEstado(e.id, "publicada")}>Mantener</Btn>
                      <Btn variant="danger" onClick={() => setEstado(e.id, "oculta")}>Eliminar</Btn>
                      <Btn variant="danger">Sancionar anfitrión</Btn>
                    </>
                  )}
                  {e.estado === "publicada" && <Btn onClick={() => setEstado(e.id, "oculta")}>Ocultar</Btn>}
                  {e.estado === "oculta" && <Btn variant="primary" onClick={() => setEstado(e.id, "publicada")}>Publicar</Btn>}
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="flex w-[260px] flex-shrink-0 flex-col gap-3.5">
          <Card title="Distribución de estrellas">
            <div className="flex flex-col gap-2">
              {distribucion.map((d) => (
                <MiniBar key={d.n} label={`${d.n} ⭐`} value={String(d.count)} pct={d.pct} color="#C8870A" />
              ))}
            </div>
          </Card>
          <Card title="Mejor calificados">
            <div className="flex flex-col gap-1.5">
              {mejores.map((m) => (
                <div key={m.lugar} className="flex items-center justify-between text-[11px]">
                  <span className="font-medium">{m.lugar}</span>
                  <span style={{ color: "#166534" }}>{m.avg.toFixed(1)} ⭐ ({m.count})</span>
                </div>
              ))}
            </div>
          </Card>
          <Card title="Peor calificados">
            <div className="flex flex-col gap-1.5">
              {peores.map((m) => (
                <div key={m.lugar} className="flex items-center justify-between text-[11px]">
                  <span className="font-medium">{m.lugar}</span>
                  <span style={{ color: "#991B1B" }}>{m.avg.toFixed(1)} ⭐ ({m.count})</span>
                </div>
              ))}
            </div>
          </Card>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border bg-white p-3 text-center" style={{ borderColor: "var(--color-border-tertiary)" }}>
              <div className="text-lg font-medium">87%</div>
              <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Verificadas</div>
            </div>
            <div className="rounded-xl border bg-white p-3 text-center" style={{ borderColor: "var(--color-border-tertiary)" }}>
              <div className="text-lg font-medium">94%</div>
              <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Aprobadas sin revisión</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
