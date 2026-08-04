"use client";

import { useState } from "react";
import Link from "next/link";
import { CHIPS } from "@/lib/mock-data";
import type { Establecimiento, Promo } from "@/lib/mock-data";
import { PromoCard } from "@/components/comensal/PromoCard";
import { EstablecimientoCard } from "@/components/comensal/EstablecimientoCard";
import { TopBar } from "@/components/comensal/TopBar";

export function HomeFeed({ promos, establecimientos }: { promos: Promo[]; establecimientos: Establecimiento[] }) {
  const [activeChip, setActiveChip] = useState(0);

  return (
    <>
      <TopBar />
      <div className="flex flex-col gap-3 px-4 py-3">
        <div
          className="-mx-4 -mt-3 flex gap-1.5 overflow-x-auto border-b bg-[var(--color-background-primary)] px-4 py-2.5"
          style={{ borderColor: "var(--color-border-tertiary)" }}
        >
          {CHIPS.map((chip, i) => (
            <button
              key={chip}
              onClick={() => setActiveChip(i)}
              className="flex-shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] transition-colors"
              style={
                i === activeChip
                  ? { background: "#3B1A06", color: "#F5C842", borderColor: "#3B1A06" }
                  : {
                      background: "var(--color-background-primary)",
                      color: "var(--color-text-secondary)",
                      borderColor: "var(--color-border-tertiary)",
                    }
              }
            >
              {chip}
            </button>
          ))}
        </div>

        <section>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[13px] font-medium">Promos activas ahora</span>
            <Link href="/promos" className="text-[11px] text-[#C8870A]">
              Ver todas
            </Link>
          </div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {promos.length === 0 && (
              <p className="px-1 text-xs" style={{ color: "var(--color-text-secondary)" }}>
                No hay promos activas por ahora.
              </p>
            )}
            {promos.map((promo) => (
              <PromoCard key={promo.id} promo={promo} />
            ))}
          </div>
        </section>

        <Link
          href="/favoritos?tab=afinidad"
          className="flex items-center justify-between rounded-[var(--border-radius-lg)] px-3.5 py-3"
          style={{ background: "linear-gradient(135deg,#3B1A06,#C8870A)" }}
        >
          <div>
            <div className="text-[13px] font-medium italic text-[#F5C842]">Afinidad ✦</div>
            <div className="mt-0.5 text-[10px] text-white/70">
              Recomendaciones solo para ti · Premium
            </div>
          </div>
          <div className="whitespace-nowrap rounded-[var(--border-radius-md)] border border-white/30 bg-white/15 px-3 py-1.5 text-[11px] text-white">
            Activar ↗
          </div>
        </Link>

        <section>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[13px] font-medium">Cerca de ti</span>
            <Link href="/cerca-de-ti" className="text-[11px] text-[#C8870A]">
              Ver más
            </Link>
          </div>
          <div className="flex flex-col gap-2.5">
            {establecimientos.map((est) => (
              <EstablecimientoCard key={est.id} est={est} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
