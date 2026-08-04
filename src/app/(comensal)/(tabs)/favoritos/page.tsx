"use client";

import { IconSearch, IconWalk } from "@tabler/icons-react";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BackHeader } from "@/components/comensal/BackHeader";
import { AFINIDAD_RECOMENDADOS, FAVORITOS, HISTORIAL } from "@/lib/afinidad-data";

type Tab = "afinidad" | "historial" | "favoritos";

const TITULOS: Record<Tab, string> = {
  afinidad: "Afinidad ✦",
  historial: "Historial",
  favoritos: "Favoritos",
};

export default function FavoritosPage() {
  return (
    <Suspense>
      <FavoritosContent />
    </Suspense>
  );
}

function FavoritosContent() {
  const params = useSearchParams();
  const initial = (params.get("tab") as Tab) ?? "favoritos";
  const [tab, setTab] = useState<Tab>(["afinidad", "historial", "favoritos"].includes(initial) ? initial : "favoritos");
  const [histFiltro, setHistFiltro] = useState("Todos (47)");

  return (
    <>
      <BackHeader title={TITULOS[tab]} />
      <div className="flex flex-shrink-0 border-b" style={{ borderColor: "var(--color-border-tertiary)" }}>
        {(["afinidad", "historial", "favoritos"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="flex-1 border-b-2 py-2.5 text-center text-xs"
            style={
              tab === t
                ? { color: "#C8870A", borderColor: "#C8870A", fontWeight: 500 }
                : { color: "var(--color-text-secondary)", borderColor: "transparent" }
            }
          >
            {t === "afinidad" ? "✨ Afinidad" : t === "historial" ? "🕐 Historial" : "❤️ Favoritos"}
          </button>
        ))}
      </div>

      {tab === "afinidad" && (
        <div className="flex flex-col">
          <div className="flex flex-col gap-2 px-4 py-5" style={{ background: "linear-gradient(135deg,#1C0A00,#5D2E0C,#C8870A)" }}>
            <div className="text-xl font-medium italic text-[#F5C842]">Afinidad ✦</div>
            <div className="text-xs leading-relaxed text-white/70">
              Basado en tus 47 compras anteriores, la IA encontró los lugares que más se parecen a lo que te gusta.
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              <span className="text-[11px] text-white/60">Perfil actualizado hace 2 horas · Solo disponible en Premium</span>
            </div>
          </div>

          <div className="border-b px-4 py-3.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
            <div className="mb-2.5 text-[11px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
              Lo que aprendí de ti
            </div>
            {[
              { label: "Cocinas favoritas", chips: ["Criolla", "Casera", "Oriental"] },
              { label: "Presupuesto habitual", val: "$12.000 – $22.000" },
              { label: "Hora preferida", val: "12pm – 2pm" },
              { label: "Modalidad favorita", val: "En el sitio (78%)" },
              { label: "Promos que usas más", chips: ["Almuerzo ejecutivo", "Hora valle"] },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between border-b py-2 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <span className="text-xs font-medium">{row.label}</span>
                {row.chips ? (
                  <div className="flex max-w-[200px] flex-wrap justify-end gap-1">
                    {row.chips.map((c) => (
                      <span key={c} className="rounded-full border border-[#FCD34D] bg-[#FEF3C7] px-2 py-0.5 text-[10px] text-[#92400E]">
                        {c}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                    {row.val}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 px-4 py-3.5">
            <div className="text-[11px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
              Recomendados para ti hoy
            </div>
            <div className="flex items-start gap-2 rounded-[var(--border-radius-lg)] border border-[#FCD34D] bg-[#FFFBEB] px-3.5 py-3">
              <span className="text-lg">💡</span>
              <span className="text-[11px] leading-relaxed text-[#78350F]">
                Hoy hay <strong>3 lugares nuevos</strong> que coinciden con tu perfil. Dos tienen promo activa ahora.
              </span>
            </div>
            {AFINIDAD_RECOMENDADOS.map((r) => (
              <Link
                key={r.nombre}
                href={`/establecimiento/${encodeURIComponent(r.nombre)}`}
                className="overflow-hidden rounded-[var(--border-radius-lg)] border"
                style={{ borderColor: "var(--color-border-tertiary)", opacity: r.atenuado ? 0.6 : 1 }}
              >
                <div className="flex items-center gap-2 px-3 py-2.5" style={{ background: "var(--color-background-secondary)" }}>
                  <div
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] text-xl"
                    style={{ background: "var(--color-background-primary)" }}
                  >
                    {r.emoji}
                  </div>
                  <div className="flex-1">
                    <div className="text-[13px] font-medium">{r.nombre}</div>
                    <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {r.tipo}
                    </div>
                  </div>
                  <span
                    className="rounded-full px-2 py-1 text-[11px] font-medium"
                    style={r.matchAlto ? { background: "#F0FDF4", color: "#166534" } : { background: "#FEF3C7", color: "#92400E" }}
                  >
                    {r.match}% match
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <span className="flex-1 text-[11px] leading-snug" style={{ color: "var(--color-text-secondary)" }}>
                    {r.razon}
                  </span>
                  <span className="whitespace-nowrap text-[13px] font-medium text-[#C8870A]">{r.precio}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {tab === "historial" && (
        <div className="flex flex-col">
          <div className="flex gap-1.5 overflow-x-auto border-b px-4 py-2.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
            {["Todos (47)", "Este mes (14)", "Promos (38)", "En sitio (36)", "Para llevar (11)"].map((c) => (
              <button
                key={c}
                onClick={() => setHistFiltro(c)}
                className="flex-shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px]"
                style={
                  histFiltro === c
                    ? { background: "#3B1A06", color: "#F5C842", borderColor: "#3B1A06" }
                    : { background: "var(--color-background-secondary)", color: "var(--color-text-secondary)", borderColor: "var(--color-border-tertiary)" }
                }
              >
                {c}
              </button>
            ))}
          </div>
          <div className="px-4">
            {HISTORIAL.map((grupo) => (
              <div key={grupo.mes}>
                <div className="py-2.5 text-[11px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                  {grupo.mes}
                </div>
                {grupo.compras.map((c, i) => (
                  <div key={i} className="flex items-center gap-2.5 border-b py-2.5 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <div
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] text-xl"
                      style={{ background: "var(--color-background-secondary)" }}
                    >
                      {c.emoji}
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-medium">{c.nombre}</div>
                      <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        {c.lugar}
                      </div>
                      <div className="mt-1 flex gap-1.5">
                        {c.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-full border px-1.5 py-0.5 text-[9px]"
                            style={{ background: "var(--color-background-secondary)", borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-shrink-0 flex-col items-end gap-1">
                      <span className="text-xs font-medium text-[#C8870A]">{c.precio}</span>
                      <span className="text-[10px] text-green-700">{c.ahorro}</span>
                      <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        {c.fecha}
                      </span>
                      <span className="text-[11px] text-amber-500">{"★".repeat(c.estrellas)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ))}
            <div className="cursor-pointer py-4 text-center text-[11px] text-[#C8870A]">Ver 42 compras anteriores →</div>
          </div>
        </div>
      )}

      {tab === "favoritos" && (
        <div className="flex flex-col">
          <div className="border-b px-4 py-2.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
            <div className="relative">
              <IconSearch size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2" color="var(--color-text-secondary)" />
              <input
                placeholder="Buscar en mis favoritos..."
                className="w-full rounded-[var(--border-radius-lg)] border py-2 pl-8 pr-3 text-xs outline-none"
                style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 px-4 py-3">
            {FAVORITOS.map((f) => (
              <Link
                key={f.nombre}
                href={`/establecimiento/${encodeURIComponent(f.nombre)}`}
                className="overflow-hidden rounded-[var(--border-radius-lg)] border"
                style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-primary)" }}
              >
                <div className="relative flex h-20 items-center justify-center text-3xl" style={{ background: "var(--color-background-secondary)" }}>
                  {f.emoji}
                  <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-red-500/90 text-xs">❤️</span>
                  <span
                    className="absolute bottom-1.5 left-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-medium text-white"
                    style={{ background: f.abierto ? "rgba(34,197,94,.9)" : "rgba(239,68,68,.8)" }}
                  >
                    {f.abierto ? "Abierto" : "Cerrado"}
                  </span>
                </div>
                <div className="p-2.5">
                  <div className="truncate text-xs font-medium">{f.nombre}</div>
                  <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                    {f.tipo}
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="flex items-center gap-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      <IconWalk size={10} /> {f.distMin} min
                    </span>
                    <span className="text-[10px] font-medium text-[#C8870A]">⭐ {f.rating}</span>
                  </div>
                  {f.promo && (
                    <span className="mt-1 inline-block rounded-full bg-[#FEF3C7] px-1.5 py-0.5 text-[9px] text-[#92400E]">{f.promo}</span>
                  )}
                  {f.nota && (
                    <div className="mt-1 text-[9px]" style={{ color: "var(--color-text-secondary)" }}>
                      {f.nota}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
