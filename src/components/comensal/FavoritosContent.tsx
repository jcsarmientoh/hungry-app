"use client";

import { IconHeartOff } from "@tabler/icons-react";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BackHeader } from "@/components/comensal/BackHeader";
import { AFINIDAD_RECOMENDADOS } from "@/lib/afinidad-data";
import type { FavoritoRow, TransaccionRow } from "@/lib/queries";
import { toggleFavorito } from "@/lib/queries-client";

type Tab = "afinidad" | "historial" | "favoritos";

const TITULOS: Record<Tab, string> = {
  afinidad: "Afinidad ✦",
  historial: "Historial",
  favoritos: "Favoritos",
};

export function FavoritosContent({
  userId,
  favoritos,
  historial,
}: {
  userId: string | null;
  favoritos: FavoritoRow[];
  historial: TransaccionRow[];
}) {
  return (
    <Suspense>
      <Contenido userId={userId} favoritosIniciales={favoritos} historial={historial} />
    </Suspense>
  );
}

function Contenido({
  userId,
  favoritosIniciales,
  historial,
}: {
  userId: string | null;
  favoritosIniciales: FavoritoRow[];
  historial: TransaccionRow[];
}) {
  const params = useSearchParams();
  const initial = (params.get("tab") as Tab) ?? "favoritos";
  const [tab, setTab] = useState<Tab>(["afinidad", "historial", "favoritos"].includes(initial) ? initial : "favoritos");
  const [favoritos, setFavoritos] = useState(favoritosIniciales);

  async function quitarFavorito(establecimientoId: string) {
    if (!userId) return;
    setFavoritos((prev) => prev.filter((f) => f.establecimientoId !== establecimientoId));
    await toggleFavorito(userId, establecimientoId, false);
  }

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
              Recomendaciones personalizadas con IA, basadas en tu historial de compras.
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span className="text-[11px] text-white/60">Vista previa · el motor de recomendación aún no está construido</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 px-4 py-3.5">
            <div className="text-[11px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
              Así se vería (datos de ejemplo)
            </div>
            {AFINIDAD_RECOMENDADOS.map((r) => (
              <div
                key={r.nombre}
                className="overflow-hidden rounded-[var(--border-radius-lg)] border"
                style={{ borderColor: "var(--color-border-tertiary)", opacity: 0.7 }}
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
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "historial" && (
        <div className="flex flex-col px-4 py-3">
          {!userId ? (
            <LoginPrompt texto="Inicia sesión para ver tu historial de compras." />
          ) : historial.length === 0 ? (
            <EmptyState texto="Todavía no has hecho ninguna compra." />
          ) : (
            <div className="flex flex-col">
              {historial.map((t) => (
                <div key={t.id} className="flex items-center gap-2.5 border-b py-2.5 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <div
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] text-xl"
                    style={{ background: "var(--color-background-secondary)" }}
                  >
                    {t.establecimientoEmoji}
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-medium">{t.promoNombre ?? "Compra"}</div>
                    <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {t.establecimientoNombre}
                    </div>
                    {!t.tieneEvaluacion && (
                      <Link href="/evaluaciones" className="mt-1 inline-block text-[10px] text-[#C8870A]">
                        Evaluar esta compra →
                      </Link>
                    )}
                  </div>
                  <div className="flex flex-shrink-0 flex-col items-end gap-1">
                    <span className="text-xs font-medium text-[#C8870A]">${t.precioPagado.toLocaleString("es-CO")}</span>
                    <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {new Date(t.createdAt).toLocaleDateString("es-CO")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "favoritos" && (
        <div className="flex flex-col px-4 py-3">
          {!userId ? (
            <LoginPrompt texto="Inicia sesión para guardar y ver tus favoritos." />
          ) : favoritos.length === 0 ? (
            <EmptyState texto="Aún no tienes favoritos. Toca el corazón en cualquier establecimiento para guardarlo." />
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {favoritos.map((f) => (
                <div
                  key={f.establecimientoId}
                  className="overflow-hidden rounded-[var(--border-radius-lg)] border"
                  style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-primary)" }}
                >
                  <Link href={`/establecimiento/${f.establecimientoId}`}>
                    <div className="relative flex h-20 items-center justify-center text-3xl" style={{ background: "var(--color-background-secondary)" }}>
                      {f.emoji}
                    </div>
                  </Link>
                  <div className="p-2.5">
                    <Link href={`/establecimiento/${f.establecimientoId}`} className="block truncate text-xs font-medium">
                      {f.nombre}
                    </Link>
                    <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {f.tipo}
                    </div>
                    <button
                      onClick={() => quitarFavorito(f.establecimientoId)}
                      className="mt-1.5 flex items-center gap-1 text-[10px] text-red-500"
                    >
                      <IconHeartOff size={11} /> Quitar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

function LoginPrompt({ texto }: { texto: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="text-3xl">🔒</span>
      <p className="max-w-[220px] text-xs" style={{ color: "var(--color-text-secondary)" }}>
        {texto}
      </p>
      <Link href="/login?next=/favoritos" className="rounded-[var(--border-radius-lg)] bg-[#C8870A] px-5 py-2 text-xs font-medium text-white">
        Iniciar sesión
      </Link>
    </div>
  );
}

function EmptyState({ texto }: { texto: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      <span className="text-3xl">🤷</span>
      <p className="max-w-[220px] text-xs" style={{ color: "var(--color-text-secondary)" }}>
        {texto}
      </p>
    </div>
  );
}
