"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, HorizTabs, Kpi, SearchInput, Select } from "@/components/admin/ui";
import type { AdminComensal } from "@/lib/queries-admin";
import { activarPremiumManual } from "@/lib/queries-admin-client";

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

type Tab = "todos" | "premium" | "activo";

export function ComensalesContent({ comensales }: { comensales: AdminComensal[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("todos");
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState<"todos" | "premium" | "gratis">("todos");
  const [selId, setSelId] = useState<string | null>(null);
  const [procesando, setProcesando] = useState(false);

  const sel = comensales.find((c) => c.id === selId) ?? null;

  const filtrados = useMemo(() => {
    return comensales.filter((c) => {
      if (tab === "premium" && !c.premium) return false;
      if (tab === "activo" && c.racha < 4) return false;
      if (tipo === "premium" && !c.premium) return false;
      if (tipo === "gratis" && c.premium) return false;
      if (q && !`${c.nombre} ${c.email}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [comensales, tab, tipo, q]);

  const premiumCount = comensales.filter((c) => c.premium).length;
  const rachaCount = comensales.filter((c) => c.racha === 4).length;

  async function onActivarPremium() {
    if (!sel) return;
    setProcesando(true);
    await activarPremiumManual(sel.id, sel.nombre);
    setProcesando(false);
    router.refresh();
  }

  return (
    <>
      <TopBar title="Comensales" right={<Btn>Exportar</Btn>} />

      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
          <div className="grid grid-cols-3 gap-2.5">
            <Kpi label="Total registrados" value={String(comensales.length)} deltaTone="neutral" />
            <Kpi label="Premium activos" value={String(premiumCount)} sub={comensales.length ? `${Math.round((premiumCount / comensales.length) * 100)}% conversión` : undefined} />
            <Kpi label="Comensal Activo 🔥" value={String(rachaCount)} sub="4 semanas consecutivas" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <HorizTabs
              tabs={[
                { id: "todos", label: `Todos (${comensales.length})` },
                { id: "premium", label: `Premium (${premiumCount})` },
                { id: "activo", label: `Comensal Activo (${rachaCount})` },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SearchInput value={q} onChange={setQ} placeholder="Buscar por nombre o email..." />
            <Select
              value={tipo}
              onChange={setTipo}
              options={[
                { value: "todos", label: "Todos" },
                { value: "premium", label: "Premium" },
                { value: "gratis", label: "Gratis" },
              ]}
            />
            <span className="ml-auto text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
              {filtrados.length} de {comensales.length}
            </span>
          </div>

          <Card>
            {filtrados.length === 0 ? (
              <p className="py-8 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>Sin comensales que coincidan.</p>
            ) : (
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="text-left" style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    {["Comensal", "Tipo", "Registro", "Compras/mes", "Gasto/mes", "Racha"].map((h) => (
                      <th key={h} className="pb-2 pr-2 text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => setSelId(c.id)}
                      className="cursor-pointer"
                      style={{ borderBottom: "0.5px solid var(--color-border-tertiary)", background: selId === c.id ? "#FFFBEB" : undefined }}
                    >
                      <td className="py-2 pr-2">
                        <div className="font-medium">{c.nombre}</div>
                        <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>{c.email}</div>
                      </td>
                      <td className="py-2 pr-2">
                        <span className="rounded-full px-2 py-0.5 text-[10px]" style={c.premium ? { background: "#FEF3C7", color: "#92400E" } : { background: "#F3F4F6", color: "#374151" }}>
                          {c.premium ? "Premium" : "Gratis"}
                        </span>
                      </td>
                      <td className="py-2 pr-2" style={{ color: "var(--color-text-secondary)" }}>{c.registro}</td>
                      <td className="py-2 pr-2">{c.comprasMes}</td>
                      <td className="py-2 pr-2 font-medium">{fmt(c.gastoMes)}</td>
                      <td className="py-2 pr-2">
                        <div className="flex gap-0.5">
                          {Array.from({ length: 4 }).map((_, i) => (
                            <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: i < c.racha ? "#C8870A" : "var(--color-border-tertiary)" }} />
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>

        {sel && (
          <div className="w-[300px] flex-shrink-0 overflow-y-auto border-l bg-white p-4" style={{ borderColor: "var(--color-border-tertiary)" }}>
            <div className="mb-3 flex items-start justify-between">
              <div>
                <div className="font-medium">{sel.nombre}</div>
                <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{sel.email}</div>
              </div>
              <button onClick={() => setSelId(null)} className="text-xs" style={{ color: "var(--color-text-secondary)" }}>✕</button>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Compras/mes</div>
                <div className="text-sm font-medium">{sel.comprasMes}</div>
              </div>
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Gasto/mes</div>
                <div className="text-sm font-medium">{fmt(sel.gastoMes)}</div>
              </div>
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Racha</div>
                <div className="text-sm font-medium">{sel.racha}/4</div>
              </div>
              <div className="rounded-lg p-2" style={{ background: "var(--color-background-secondary)" }}>
                <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Favoritos</div>
                <div className="text-sm font-medium">{sel.favoritos.length}</div>
              </div>
            </div>

            <div className="mb-3 rounded-xl border p-3" style={{ borderColor: "var(--color-border-tertiary)" }}>
              <div className="mb-2 text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>Comensal Activo 🔥</div>
              <div className="flex justify-center gap-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-xs"
                    style={
                      i < sel.racha
                        ? { background: "#C8870A", color: "#fff" }
                        : { background: "var(--color-background-secondary)", color: "var(--color-text-secondary)" }
                    }
                  >
                    {i < sel.racha ? "✓" : i + 1}
                  </div>
                ))}
              </div>
              {sel.comodinUsado && (
                <div className="mt-2 text-center text-[10px]" style={{ color: "var(--color-text-secondary)" }}>Usó su comodín este mes</div>
              )}
              {sel.racha === 4 && (
                <div className="mt-2 rounded-lg p-2 text-center text-[11px]" style={{ background: "#F0FDF4", color: "#166534" }}>
                  🎉 Próximo mes Premium gratis
                </div>
              )}
            </div>

            <div className="mb-3 flex flex-col gap-1.5 text-[11px]">
              <Row label="Plan" value={sel.premium ? "Premium" : "Gratis"} />
              <Row label="Registro" value={sel.registro} />
              <Row label="Comodín usado" value={sel.comodinUsado ? "Sí" : "No"} />
            </div>

            {sel.favoritos.length > 0 && (
              <div className="mb-3">
                <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>Favoritos</div>
                <div className="flex flex-col gap-1">
                  {sel.favoritos.map((f) => (
                    <div key={f} className="flex items-center justify-between rounded-lg p-2 text-[11px]" style={{ background: "var(--color-background-secondary)" }}>
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!sel.premium && (
              <Btn className="w-full justify-center" disabled={procesando} onClick={onActivarPremium}>Activar Premium manual</Btn>
            )}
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
