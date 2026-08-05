"use client";

import { useMemo, useState } from "react";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, HorizTabs, Kpi, SearchInput, Select } from "@/components/admin/ui";
import { ADMIN_CONTENIDO, ADMIN_PICKS_EDITORIALES, type AdminContenido } from "@/lib/admin-mock-data";

type Tab = "todos" | "pendientes" | "reportados" | "rechazados";

const TIPO_EMOJI: Record<string, string> = { foto: "🖼️", menu: "📋", perfil: "👤" };
const TIPO_LABEL: Record<string, string> = { foto: "Foto", menu: "Menú", perfil: "Perfil" };

export function ContenidoContent() {
  const [items, setItems] = useState(ADMIN_CONTENIDO);
  const [tab, setTab] = useState<Tab>("todos");
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState<"todos" | AdminContenido["tipo"]>("todos");

  const pendientes = items.filter((i) => i.estado === "pendiente").length;
  const reportados = items.filter((i) => i.estado === "reportado").length;
  const rechazados = items.filter((i) => i.estado === "rechazado").length;

  const filtrados = useMemo(() => {
    return items.filter((i) => {
      if (tab === "pendientes" && i.estado !== "pendiente") return false;
      if (tab === "reportados" && i.estado !== "reportado") return false;
      if (tab === "rechazados" && i.estado !== "rechazado") return false;
      if (tipo !== "todos" && i.tipo !== tipo) return false;
      if (q && !i.anfitrion.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [items, tab, tipo, q]);

  function setEstado(id: string, estado: AdminContenido["estado"]) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, estado } : i)));
  }

  return (
    <>
      <TopBar title="Contenido" right={<Btn variant="primary">Aprobar todo pendiente ({pendientes})</Btn>} />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
        <div className="grid grid-cols-4 gap-2.5">
          <Kpi label="Fotos aprobadas" value="2.841" delta="↑ +124 esta semana" />
          <Kpi label="Pendientes de revisión" value={String(pendientes)} deltaTone="neutral" />
          <Kpi label="Reportados por comensales" value={String(reportados)} deltaTone="neutral" />
          <Kpi label="Picks editoriales activos" value={String(ADMIN_PICKS_EDITORIALES.length)} deltaTone="neutral" />
        </div>

        <HorizTabs
          tabs={[
            { id: "todos", label: `Todos (${items.length})` },
            { id: "pendientes", label: `Pendientes (${pendientes})` },
            { id: "reportados", label: `Reportados (${reportados})` },
            { id: "rechazados", label: `Rechazados (${rechazados})` },
          ]}
          active={tab}
          onChange={setTab}
        />

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={q} onChange={setQ} placeholder="Buscar establecimiento..." />
          <Select value={tipo} onChange={setTipo} options={[{ value: "todos", label: "Todos los tipos" }, { value: "foto", label: "Foto" }, { value: "menu", label: "Menú" }, { value: "perfil", label: "Perfil" }]} />
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {filtrados.map((i) => (
            <Card key={i.id}>
              <div className="mb-2 flex h-20 items-center justify-center rounded-lg text-3xl" style={{ background: "var(--color-background-secondary)" }}>
                {TIPO_EMOJI[i.tipo]}
              </div>
              <div className="mb-0.5 flex items-center gap-1 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                {TIPO_LABEL[i.tipo]} · {i.fecha}
                {i.reportado && <span className="rounded-full px-1.5 py-0.5" style={{ background: "#FEF2F2", color: "#991B1B" }}>Reportado</span>}
              </div>
              <div className="mb-0.5 text-xs font-medium">{i.anfitrion}</div>
              <div className="mb-2 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{i.desc}</div>
              <div className="flex flex-wrap gap-1">
                {i.estado === "pendiente" && (
                  <>
                    <Btn variant="primary" onClick={() => setEstado(i.id, "aprobado")}>Aprobar</Btn>
                    <Btn variant="danger" onClick={() => setEstado(i.id, "rechazado")}>Rechazar</Btn>
                  </>
                )}
                {i.estado === "reportado" && (
                  <>
                    <Btn onClick={() => setEstado(i.id, "aprobado")}>Mantener</Btn>
                    <Btn variant="danger" onClick={() => setEstado(i.id, "rechazado")}>Eliminar</Btn>
                  </>
                )}
                {i.estado === "aprobado" && (
                  <>
                    <Btn onClick={() => setEstado(i.id, "rechazado")}>Ocultar</Btn>
                    <Btn variant="primary">Hacer pick</Btn>
                  </>
                )}
                {i.estado === "rechazado" && (
                  <>
                    <Btn onClick={() => setEstado(i.id, "aprobado")}>Reconsiderar</Btn>
                    <Btn>Notificar</Btn>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>

        <Card title="Picks editoriales" action={<Btn variant="primary">Nuevo pick</Btn>}>
          <div className="grid grid-cols-3 gap-2.5">
            {ADMIN_PICKS_EDITORIALES.map((p) => (
              <div key={p.id} className="flex items-start gap-2.5 rounded-xl p-3" style={{ background: "var(--color-background-secondary)" }}>
                <span className="text-2xl">{p.emoji}</span>
                <div className="flex-1">
                  <div className="text-xs font-medium">{p.establecimiento}</div>
                  <div className="mt-0.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{p.caption}</div>
                </div>
                <button className="text-xs" style={{ color: "var(--color-text-secondary)" }}>✕</button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
