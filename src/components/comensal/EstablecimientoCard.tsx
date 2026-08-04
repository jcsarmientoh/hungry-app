import { IconWalk } from "@tabler/icons-react";
import Link from "next/link";
import type { Establecimiento } from "@/lib/mock-data";

export function EstablecimientoCard({ est }: { est: Establecimiento }) {
  return (
    <Link
      href={`/establecimiento/${est.id}`}
      className="flex gap-2.5 rounded-[var(--border-radius-lg)] border p-3 transition-colors hover:border-[#C8870A]"
      style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-primary)" }}
    >
      <div
        className="relative flex h-[60px] w-[60px] flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] text-2xl"
        style={{ background: "var(--color-background-secondary)" }}
      >
        {est.emoji}
        <span
          className={`absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
            est.abierto ? "bg-green-500" : "bg-red-500"
          }`}
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-medium">{est.nombre}</div>
        <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
          {est.tipo}
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {est.tags.map((tag) => {
            const promoTag = tag.includes("Promo") || tag.toLowerCase().includes("hour");
            return (
              <span
                key={tag}
                className="rounded-full border px-1.5 py-0.5 text-[9px]"
                style={
                  promoTag
                    ? { background: "#FEF3C7", borderColor: "#FCD34D", color: "#92400E" }
                    : {
                        background: "var(--color-background-secondary)",
                        borderColor: "var(--color-border-tertiary)",
                        color: "var(--color-text-secondary)",
                      }
                }
              >
                {tag}
              </span>
            );
          })}
        </div>
        <div className="mt-1.5 flex items-center justify-between">
          <span
            className="flex items-center gap-1 text-[10px]"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {est.distMin != null && (
              <>
                <IconWalk size={11} />
                {est.distMin} min
              </>
            )}
          </span>
          <span className="text-[11px] font-medium text-[#C8870A]">
            {est.rating != null ? `⭐ ${est.rating}` : "🆕 Nuevo"}
          </span>
        </div>
      </div>
    </Link>
  );
}
