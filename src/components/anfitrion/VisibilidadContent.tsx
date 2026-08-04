"use client";

import { IconInfoCircle } from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Card, HorizTabs } from "@/components/anfitrion/ui";
import type { PromoAnfitrion } from "@/lib/queries-anfitrion";

type TabId = "promos" | "analytics";

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

export function VisibilidadContent({ promos }: { promos: PromoAnfitrion[] }) {
  const [tab, setTab] = useState<TabId>("promos");

  const ventasHoy = promos.reduce((sum, p) => sum + p.ingresosHoy, 0);
  const vendidosHoy = promos.reduce((sum, p) => sum + p.vendidosHoy, 0);

  return (
    <>
      <TopBar title="Mi visibilidad" back />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
        <div className="flex items-center gap-1.5 rounded-lg p-2.5 text-[11px]" style={{ background: "#EFF6FF", color: "#1E40AF" }}>
          <IconInfoCircle size={14} className="flex-shrink-0" />
          Todavía no hay tracking de comportamiento (vistas de perfil, clics, heatmap de horas, búsquedas) — eso requiere instrumentar la app Comensal. Lo único real aquí es el rendimiento de tus promos por ventas.
        </div>

        <HorizTabs
          tabs={[
            { id: "promos", label: "Rendimiento de mis promos" },
            { id: "analytics", label: "Analytics Pro 🔒" },
          ]}
          active={tab}
          onChange={setTab}
        />

        {tab === "promos" && (
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border bg-white p-3" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <div className="mb-1 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                  Vendidos hoy (todas las promos)
                </div>
                <div className="font-serif text-xl italic">{vendidosHoy}</div>
              </div>
              <div className="rounded-lg border bg-white p-3" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <div className="mb-1 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                  Ingresos hoy
                </div>
                <div className="font-serif text-xl italic">{fmt(ventasHoy)}</div>
              </div>
            </div>

            <Card title="Rendimiento por promoción — hoy">
              {promos.length === 0 ? (
                <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                  Aún no tienes promociones activas.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {promos
                    .slice()
                    .sort((a, b) => b.ingresosHoy - a.ingresosHoy)
                    .map((p) => (
                      <div key={p.id} className="rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
                        <div className="mb-1.5 flex items-center justify-between">
                          <span className="font-serif text-xs italic">{p.nombre}</span>
                          <span className="text-[10px]" style={{ color: p.activa ? "#166534" : "var(--color-text-secondary)" }}>
                            {p.activa ? "Activa" : "Pausada"}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <MiniStat label="Vendidos hoy" val={String(p.vendidosHoy)} />
                          <MiniStat label="Ingresos hoy" val={fmt(p.ingresosHoy)} color="#C8870A" />
                          <MiniStat label="Precio" val={fmt(p.precioHungry)} />
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {tab === "analytics" && (
          <div className="flex flex-col items-center gap-2 rounded-xl p-8 text-center" style={{ background: "#FFFBEB", border: "0.5px solid #FCD34D" }}>
            <span className="text-3xl">🔒</span>
            <div className="font-serif text-sm italic" style={{ color: "#78350F" }}>
              Analytics de comportamiento
            </div>
            <p className="max-w-md text-[11px] leading-relaxed" style={{ color: "#92400E" }}>
              Con el plan Pro accedes a datos avanzados: cómo navegan los comensales en tu perfil, qué fotos ven más, dónde abandonan antes de pagar, y comparativo con otros anfitriones de tu zona. (Requiere además instrumentar tracking en la app Comensal — pendiente).
            </p>
            <Link href="/anfitrion/suscripcion" className="mt-1 rounded-lg bg-[#C8870A] px-5 py-2 text-xs text-white">
              Ver plan Pro →
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

function MiniStat({ label, val, color }: { label: string; val: string; color?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px]" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </span>
      <span className="text-xs font-medium" style={{ color }}>
        {val}
      </span>
    </div>
  );
}
