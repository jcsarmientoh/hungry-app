"use client";

import { IconInfoCircle } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, HorizTabs, Kpi, SearchInput } from "@/components/admin/ui";
import type { AdminFoto, AdminPick } from "@/lib/queries-admin";
import { crearPick, eliminarPick, moderarFoto } from "@/lib/queries-admin-client";

type Tab = "todos" | "pendientes" | "reportados" | "rechazados";

export function ContenidoContent({
  fotos,
  picks,
  establecimientos,
}: {
  fotos: AdminFoto[];
  picks: AdminPick[];
  establecimientos: { id: string; nombre: string }[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("todos");
  const [q, setQ] = useState("");
  const [procesando, setProcesando] = useState<string | null>(null);
  const [nuevoEstId, setNuevoEstId] = useState(establecimientos[0]?.id ?? "");
  const [nuevoCaption, setNuevoCaption] = useState("");
  const [creando, setCreando] = useState(false);

  const pendientes = fotos.filter((f) => f.estado === "pendiente").length;
  const reportados = fotos.filter((f) => f.estado === "reportado").length;
  const rechazados = fotos.filter((f) => f.estado === "rechazado").length;

  const filtradas = useMemo(() => {
    return fotos.filter((f) => {
      if (tab === "pendientes" && f.estado !== "pendiente") return false;
      if (tab === "reportados" && f.estado !== "reportado") return false;
      if (tab === "rechazados" && f.estado !== "rechazado") return false;
      if (q && !f.anfitrion.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [fotos, tab, q]);

  async function cambiarEstado(id: string, estado: "aprobado" | "rechazado" | "reportado") {
    setProcesando(id);
    await moderarFoto(id, estado);
    setProcesando(null);
    router.refresh();
  }

  async function onCrearPick() {
    if (!nuevoEstId || !nuevoCaption.trim()) return;
    setCreando(true);
    await crearPick(nuevoEstId, nuevoCaption.trim());
    setCreando(false);
    setNuevoCaption("");
    router.refresh();
  }

  async function onEliminarPick(id: string) {
    await eliminarPick(id);
    router.refresh();
  }

  return (
    <>
      <TopBar title="Contenido" right={<Btn>Exportar</Btn>} />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
        <div className="flex items-center gap-2 rounded-xl border p-2.5 text-[11px]" style={{ background: "#EFF6FF", borderColor: "#BFDBFE", color: "#1E3A5F" }}>
          <IconInfoCircle size={14} className="flex-shrink-0" />
          Solo se modera contenido tipo foto — cambios de menú o de perfil todavía no pasan por una cola de revisión.
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <Kpi label="Pendientes de revisión" value={String(pendientes)} deltaTone="neutral" />
          <Kpi label="Reportadas por comensales" value={String(reportados)} deltaTone="neutral" />
          <Kpi label="Picks editoriales activos" value={String(picks.length)} deltaTone="neutral" />
        </div>

        <HorizTabs
          tabs={[
            { id: "todos", label: `Todas (${fotos.length})` },
            { id: "pendientes", label: `Pendientes (${pendientes})` },
            { id: "reportados", label: `Reportadas (${reportados})` },
            { id: "rechazados", label: `Rechazadas (${rechazados})` },
          ]}
          active={tab}
          onChange={setTab}
        />

        <SearchInput value={q} onChange={setQ} placeholder="Buscar establecimiento..." />

        {filtradas.length === 0 ? (
          <p className="py-8 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>Sin fotos que coincidan.</p>
        ) : (
          <div className="grid grid-cols-4 gap-2.5">
            {filtradas.map((f) => (
              <Card key={f.id}>
                <div className="mb-2 flex h-20 items-center justify-center overflow-hidden rounded-lg text-3xl" style={{ background: "var(--color-background-secondary)" }}>
                  {f.url.startsWith("http") ? <img src={f.url} alt="" className="h-full w-full object-cover" /> : "🖼️"}
                </div>
                <div className="mb-0.5 flex items-center gap-1 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                  Foto · {f.fecha}
                  {f.estado === "reportado" && <span className="rounded-full px-1.5 py-0.5" style={{ background: "#FEF2F2", color: "#991B1B" }}>Reportado</span>}
                </div>
                <div className="mb-2 text-xs font-medium">{f.anfitrion}</div>
                <div className="flex flex-wrap gap-1">
                  {f.estado === "pendiente" && (
                    <>
                      <Btn variant="primary" disabled={procesando === f.id} onClick={() => cambiarEstado(f.id, "aprobado")}>Aprobar</Btn>
                      <Btn variant="danger" disabled={procesando === f.id} onClick={() => cambiarEstado(f.id, "rechazado")}>Rechazar</Btn>
                    </>
                  )}
                  {f.estado === "reportado" && (
                    <>
                      <Btn disabled={procesando === f.id} onClick={() => cambiarEstado(f.id, "aprobado")}>Mantener</Btn>
                      <Btn variant="danger" disabled={procesando === f.id} onClick={() => cambiarEstado(f.id, "rechazado")}>Eliminar</Btn>
                    </>
                  )}
                  {f.estado === "aprobado" && <Btn disabled={procesando === f.id} onClick={() => cambiarEstado(f.id, "rechazado")}>Ocultar</Btn>}
                  {f.estado === "rechazado" && <Btn disabled={procesando === f.id} onClick={() => cambiarEstado(f.id, "aprobado")}>Reconsiderar</Btn>}
                </div>
              </Card>
            ))}
          </div>
        )}

        <Card title="Picks editoriales">
          {picks.length > 0 && (
            <div className="mb-3 grid grid-cols-3 gap-2.5">
              {picks.map((p) => (
                <div key={p.id} className="flex items-start gap-2.5 rounded-xl p-3" style={{ background: "var(--color-background-secondary)" }}>
                  <span className="text-2xl">{p.emoji}</span>
                  <div className="flex-1">
                    <div className="text-xs font-medium">{p.establecimiento}</div>
                    <div className="mt-0.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{p.caption}</div>
                  </div>
                  <button onClick={() => onEliminarPick(p.id)} className="text-xs" style={{ color: "var(--color-text-secondary)" }}>✕</button>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-end gap-1.5 rounded-lg border p-2.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
            <div className="flex-shrink-0">
              <label className="mb-1 block text-[10px] font-medium" style={{ color: "var(--color-text-secondary)" }}>Establecimiento</label>
              <select
                value={nuevoEstId}
                onChange={(e) => setNuevoEstId(e.target.value)}
                className="rounded-lg border px-2 py-1.5 text-xs outline-none"
                style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
              >
                {establecimientos.map((e) => (
                  <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-[10px] font-medium" style={{ color: "var(--color-text-secondary)" }}>Caption</label>
              <input
                value={nuevoCaption}
                onChange={(e) => setNuevoCaption(e.target.value)}
                placeholder="Ej: El secreto mejor guardado de Chapinero."
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
              />
            </div>
            <Btn variant="primary" disabled={creando || !nuevoCaption.trim()} onClick={onCrearPick}>Agregar pick</Btn>
          </div>
        </Card>
      </div>
    </>
  );
}
