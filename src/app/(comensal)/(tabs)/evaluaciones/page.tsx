"use client";

import { IconInfoCircle, IconEdit, IconTrash } from "@tabler/icons-react";
import { useState } from "react";
import { BackHeader } from "@/components/comensal/BackHeader";
import { EVAL_PENDIENTES, EVAL_PUBLICADAS } from "@/lib/evaluaciones-data";

export default function EvaluacionesPage() {
  const [tab, setTab] = useState<"pendientes" | "publicadas">("pendientes");
  const [publicadas, setPublicadas] = useState<Record<string, boolean>>({});
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [opts, setOpts] = useState<Record<string, Set<string>>>({});

  const pendientesVisibles = EVAL_PENDIENTES.filter((p) => !publicadas[p.id]);

  function toggleOpt(id: string, opt: string) {
    setOpts((prev) => {
      const set = new Set(prev[id] ?? []);
      if (set.has(opt)) set.delete(opt);
      else set.add(opt);
      return { ...prev, [id]: set };
    });
  }

  function publicar(id: string) {
    if (!ratings[id]) return;
    setPublicadas((prev) => ({ ...prev, [id]: true }));
    setTab("publicadas");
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
          Pendientes ({pendientesVisibles.length})
        </button>
        <button
          onClick={() => setTab("publicadas")}
          className="flex-1 border-b-2 py-2.5 text-center text-xs"
          style={tab === "publicadas" ? { color: "#C8870A", borderColor: "#C8870A", fontWeight: 500 } : { color: "var(--color-text-secondary)", borderColor: "transparent" }}
        >
          Publicadas ({32 + Object.keys(publicadas).length})
        </button>
      </div>

      {tab === "pendientes" && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 border-b border-[#FCD34D] bg-[#FFFBEB] px-4 py-2.5 text-[11px] text-[#78350F]">
            <IconInfoCircle size={14} className="flex-shrink-0" />
            Solo puedes evaluar lugares donde compraste. Tu opinión ayuda a toda la comunidad.
          </div>

          {pendientesVisibles.length === 0 && (
            <div className="px-4 py-10 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
              No tienes evaluaciones pendientes 🎉
            </div>
          )}

          {pendientesVisibles.map((p) => (
            <div key={p.id} className="m-4 overflow-hidden rounded-[var(--border-radius-lg)] border-[1.5px]" style={{ borderColor: p.nuevo ? "#C8870A" : "var(--color-border-tertiary)" }}>
              <div
                className="flex items-center gap-2 border-b px-3 py-2.5"
                style={{ background: p.nuevo ? "#FFFBEB" : "var(--color-background-secondary)", borderColor: p.nuevo ? "#FCD34D" : "var(--color-border-tertiary)" }}
              >
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] bg-[var(--color-background-primary)] text-lg">
                  {p.emoji}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium">{p.nombre}</div>
                  <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                    {p.lugar}
                  </div>
                </div>
                {p.nuevo && <span className="ml-auto flex-shrink-0 rounded-full bg-[#C8870A] px-2 py-0.5 text-[10px] font-medium text-white">Nuevo</span>}
              </div>
              <div className="p-3">
                <div className="mb-2 text-center text-xs font-medium" style={{ color: "var(--color-text-secondary)" }}>
                  ¿Cómo estuvo?
                </div>
                <div className="mb-2.5 flex justify-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setRatings((prev) => ({ ...prev, [p.id]: n }))}
                      className="text-2xl transition-transform"
                      style={{
                        opacity: (ratings[p.id] ?? 0) >= n ? 1 : 0.35,
                        filter: (ratings[p.id] ?? 0) >= n ? "none" : "grayscale(1)",
                        transform: (ratings[p.id] ?? 0) >= n ? "scale(1.1)" : "none",
                      }}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {p.opciones.map((opt) => {
                    const on = opts[p.id]?.has(opt);
                    return (
                      <button
                        key={opt}
                        onClick={() => toggleOpt(p.id, opt)}
                        className="rounded-full border px-2.5 py-1 text-[11px]"
                        style={on ? { background: "#FEF3C7", borderColor: "#FCD34D", color: "#92400E" } : { background: "var(--color-background-secondary)", borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  placeholder="Cuéntanos más (opcional)..."
                  className="mb-2 min-h-[60px] w-full resize-none rounded-[var(--border-radius-md)] border px-2.5 py-2 text-xs outline-none"
                  style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
                />
                <button
                  onClick={() => publicar(p.id)}
                  disabled={!ratings[p.id]}
                  className="w-full rounded-[var(--border-radius-md)] bg-[#C8870A] py-2.5 text-[13px] font-medium text-white disabled:opacity-40"
                >
                  Publicar evaluación
                </button>
                <button className="mt-1 w-full py-1.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                  Saltar por ahora
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "publicadas" && (
        <div className="flex flex-col">
          <div className="border-b px-4 py-3.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
            <div className="mb-3 grid grid-cols-3 gap-2">
              {[
                { val: "4.7", label: "Tu promedio" },
                { val: String(32 + Object.keys(publicadas).length), label: "Reseñas" },
                { val: "87%", label: "5 estrellas" },
              ].map((s) => (
                <div key={s.label} className="rounded-[var(--border-radius-md)] bg-[var(--color-background-secondary)] p-2.5 text-center">
                  <div className="text-xl font-medium text-[#C8870A]">{s.val}</div>
                  <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
            {[
              { star: "5★", pct: 87, count: 28 },
              { star: "4★", pct: 9, count: 3 },
              { star: "3★", pct: 3, count: 1 },
              { star: "2★", pct: 0, count: 0 },
              { star: "1★", pct: 0, count: 0 },
            ].map((d) => (
              <div key={d.star} className="mb-1 flex items-center gap-2 text-[11px]">
                <span className="w-5 text-right" style={{ color: "var(--color-text-secondary)" }}>
                  {d.star}
                </span>
                <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-[var(--color-background-secondary)]">
                  <div className="h-full rounded-full bg-amber-500" style={{ width: `${d.pct}%` }} />
                </div>
                <span className="w-5 text-right text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                  {d.count}
                </span>
              </div>
            ))}
          </div>

          <div className="px-4">
            {EVAL_PUBLICADAS.map((grupo) => (
              <div key={grupo.mes}>
                <div className="py-2.5 text-[11px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                  {grupo.mes}
                </div>
                {grupo.items.map((ev, i) => (
                  <div key={i} className="border-b py-2.5 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <div className="mb-1 flex items-center gap-2">
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] bg-[var(--color-background-secondary)] text-base">
                        {ev.emoji}
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-medium">{ev.lugar}</div>
                        <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                          {ev.plato}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-amber-500">{"★".repeat(ev.estrellas)}</div>
                        <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                          {ev.fecha}
                        </div>
                      </div>
                    </div>
                    <p className="mb-1.5 text-xs leading-relaxed">&ldquo;{ev.texto}&rdquo;</p>
                    <div className="mb-1.5 flex flex-wrap gap-1">
                      {ev.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border px-1.5 py-0.5 text-[9px]"
                          style={{ background: "var(--color-background-secondary)", borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}
                        >
                          {t}
                        </span>
                      ))}
                      <span className="rounded-full bg-[#EFF6FF] px-1.5 py-0.5 text-[9px] text-[#1D4ED8]">✓ Compra verificada</span>
                    </div>
                    <div className="flex gap-1.5">
                      <button className="flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px]" style={{ borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}>
                        <IconEdit size={11} /> Editar
                      </button>
                      <button className="flex items-center gap-1 rounded-full border border-[#FECACA] px-2.5 py-1 text-[10px] text-red-500">
                        <IconTrash size={11} /> Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
            <div className="cursor-pointer py-4 text-center text-[11px] text-[#C8870A]">Ver 29 evaluaciones anteriores →</div>
          </div>
        </div>
      )}
    </>
  );
}
