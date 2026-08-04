"use client";

import Link from "next/link";
import { useState } from "react";
import { BackHeader } from "@/components/comensal/BackHeader";
import type { EvaluacionPublicada, TransaccionRow } from "@/lib/queries";
import { publicarEvaluacion } from "@/lib/queries-client";

const OPCIONES = ["Buena porción", "Muy sabroso", "Servicio rápido", "Buen precio", "Fácil de llegar", "Ambiente agradable"];

export function EvaluacionesContent({
  userId,
  pendientes: pendientesIniciales,
  publicadas: publicadasIniciales,
}: {
  userId: string | null;
  pendientes: TransaccionRow[];
  publicadas: EvaluacionPublicada[];
}) {
  const [tab, setTab] = useState<"pendientes" | "publicadas">("pendientes");
  const [pendientes, setPendientes] = useState(pendientesIniciales);
  const [publicadas, setPublicadas] = useState(publicadasIniciales);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [opts, setOpts] = useState<Record<string, Set<string>>>({});
  const [comentarios, setComentarios] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState<string | null>(null);

  function toggleOpt(id: string, opt: string) {
    setOpts((prev) => {
      const set = new Set(prev[id] ?? []);
      if (set.has(opt)) set.delete(opt);
      else set.add(opt);
      return { ...prev, [id]: set };
    });
  }

  async function publicar(t: TransaccionRow) {
    if (!userId || !ratings[t.id]) return;
    setEnviando(t.id);
    const { error } = await publicarEvaluacion({
      transaccionId: t.id,
      comensalId: userId,
      establecimientoId: t.establecimientoId,
      estrellas: ratings[t.id],
      comentario: comentarios[t.id] ?? "",
      tags: Array.from(opts[t.id] ?? []),
    });
    setEnviando(null);
    if (error) return;

    setPendientes((prev) => prev.filter((p) => p.id !== t.id));
    setPublicadas((prev) => [
      {
        id: t.id,
        establecimientoNombre: t.establecimientoNombre,
        establecimientoEmoji: t.establecimientoEmoji,
        estrellas: ratings[t.id],
        comentario: comentarios[t.id] || null,
        tags: Array.from(opts[t.id] ?? []),
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setTab("publicadas");
  }

  if (!userId) {
    return (
      <>
        <BackHeader title="Mis evaluaciones" />
        <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="text-3xl">🔒</span>
          <p className="max-w-[220px] text-xs" style={{ color: "var(--color-text-secondary)" }}>
            Inicia sesión para ver y publicar tus evaluaciones.
          </p>
          <Link href="/login?next=/evaluaciones" className="rounded-[var(--border-radius-lg)] bg-[#C8870A] px-5 py-2 text-xs font-medium text-white">
            Iniciar sesión
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <BackHeader title="Mis evaluaciones" />
      <div className="flex flex-shrink-0 border-b" style={{ borderColor: "var(--color-border-tertiary)" }}>
        <button
          onClick={() => setTab("pendientes")}
          className="flex-1 border-b-2 py-2.5 text-center text-xs"
          style={tab === "pendientes" ? { color: "#C8870A", borderColor: "#C8870A", fontWeight: 500 } : { color: "var(--color-text-secondary)", borderColor: "transparent" }}
        >
          Pendientes ({pendientes.length})
        </button>
        <button
          onClick={() => setTab("publicadas")}
          className="flex-1 border-b-2 py-2.5 text-center text-xs"
          style={tab === "publicadas" ? { color: "#C8870A", borderColor: "#C8870A", fontWeight: 500 } : { color: "var(--color-text-secondary)", borderColor: "transparent" }}
        >
          Publicadas ({publicadas.length})
        </button>
      </div>

      {tab === "pendientes" && (
        <div className="flex flex-col">
          {pendientes.length === 0 && (
            <div className="px-4 py-10 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
              No tienes evaluaciones pendientes 🎉
            </div>
          )}
          {pendientes.map((t) => (
            <div key={t.id} className="m-4 overflow-hidden rounded-[var(--border-radius-lg)] border-[1.5px] border-[#C8870A]">
              <div className="flex items-center gap-2 border-b border-[#FCD34D] bg-[#FFFBEB] px-3 py-2.5">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] bg-[var(--color-background-primary)] text-lg">
                  {t.establecimientoEmoji}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium">{t.promoNombre ?? "Compra"}</div>
                  <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                    {t.establecimientoNombre} · {new Date(t.createdAt).toLocaleDateString("es-CO")}
                  </div>
                </div>
              </div>
              <div className="p-3">
                <div className="mb-2 text-center text-xs font-medium" style={{ color: "var(--color-text-secondary)" }}>
                  ¿Cómo estuvo?
                </div>
                <div className="mb-2.5 flex justify-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setRatings((prev) => ({ ...prev, [t.id]: n }))}
                      className="text-2xl transition-transform"
                      style={{
                        opacity: (ratings[t.id] ?? 0) >= n ? 1 : 0.35,
                        filter: (ratings[t.id] ?? 0) >= n ? "none" : "grayscale(1)",
                        transform: (ratings[t.id] ?? 0) >= n ? "scale(1.1)" : "none",
                      }}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {OPCIONES.map((opt) => {
                    const on = opts[t.id]?.has(opt);
                    return (
                      <button
                        key={opt}
                        onClick={() => toggleOpt(t.id, opt)}
                        className="rounded-full border px-2.5 py-1 text-[11px]"
                        style={on ? { background: "#FEF3C7", borderColor: "#FCD34D", color: "#92400E" } : { background: "var(--color-background-secondary)", borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  value={comentarios[t.id] ?? ""}
                  onChange={(e) => setComentarios((prev) => ({ ...prev, [t.id]: e.target.value }))}
                  placeholder="Cuéntanos más (opcional)..."
                  className="mb-2 min-h-[60px] w-full resize-none rounded-[var(--border-radius-md)] border px-2.5 py-2 text-xs outline-none"
                  style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
                />
                <button
                  onClick={() => publicar(t)}
                  disabled={!ratings[t.id] || enviando === t.id}
                  className="w-full rounded-[var(--border-radius-md)] bg-[#C8870A] py-2.5 text-[13px] font-medium text-white disabled:opacity-40"
                >
                  {enviando === t.id ? "Publicando..." : "Publicar evaluación"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "publicadas" && (
        <div className="flex flex-col px-4 py-3">
          {publicadas.length === 0 && (
            <div className="py-10 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
              Aún no has publicado ninguna evaluación.
            </div>
          )}
          {publicadas.map((ev) => (
            <div key={ev.id} className="border-b py-2.5 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
              <div className="mb-1 flex items-center gap-2">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] bg-[var(--color-background-secondary)] text-base">
                  {ev.establecimientoEmoji}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium">{ev.establecimientoNombre}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-amber-500">{"★".repeat(ev.estrellas)}</div>
                  <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                    {new Date(ev.createdAt).toLocaleDateString("es-CO")}
                  </div>
                </div>
              </div>
              {ev.comentario && <p className="mb-1.5 text-xs leading-relaxed">&ldquo;{ev.comentario}&rdquo;</p>}
              {ev.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {ev.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border px-1.5 py-0.5 text-[9px]"
                      style={{ background: "var(--color-background-secondary)", borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
