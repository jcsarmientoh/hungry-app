import { IconClock } from "@tabler/icons-react";
import Link from "next/link";
import type { Promo } from "@/lib/mock-data";
import { formatCOP } from "@/lib/mock-data";

const BADGE_STYLES: Record<Promo["badge"], { label: string; className: string }> = {
  activa: { label: "🟢 Activa", className: "bg-green-500/90 text-white" },
  premium: { label: "💎 Premium", className: "bg-[#C8870A]/90 text-white" },
  cierre: { label: "🕐 Cierre", className: "bg-red-500/85 text-white" },
};

export function PromoCard({ promo }: { promo: Promo }) {
  const badge = BADGE_STYLES[promo.badge];

  return (
    <Link
      href={`/establecimiento/${promo.establecimientoId}`}
      className="block w-[200px] flex-shrink-0 overflow-hidden rounded-[var(--border-radius-lg)] border transition-colors hover:border-[#C8870A]"
      style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-primary)" }}
    >
      <div
        className="relative flex h-[90px] items-center justify-center text-4xl"
        style={{ background: promo.bg }}
      >
        <span>{promo.emoji}</span>
        <span
          className={`absolute left-1.5 top-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-medium ${badge.className}`}
        >
          {badge.label}
        </span>
      </div>
      <div className="p-2.5">
        <div className="mb-0.5 text-xs font-medium">{promo.nombre}</div>
        <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
          {promo.lugar}
        </div>
        <div className="mt-1.5 flex items-center gap-1.5">
          <span
            className="text-[11px] line-through"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {formatCOP(promo.orig)}
          </span>
          <span className="text-[13px] font-medium text-[#C8870A]">
            {formatCOP(promo.hungry)}
          </span>
          <span className="rounded-full bg-green-50 px-1.5 py-0.5 text-[10px] text-green-800">
            -{promo.pct}%
          </span>
        </div>
        <div
          className="mt-1 flex items-center gap-1 text-[10px]"
          style={{ color: "var(--color-text-secondary)" }}
        >
          <IconClock size={11} />
          {promo.tiempo}
        </div>
      </div>
    </Link>
  );
}
