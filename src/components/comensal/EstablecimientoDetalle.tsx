"use client";

import {
  IconArrowLeft,
  IconHeart,
  IconShare,
  IconStar,
  IconArmchair,
  IconShoppingBag,
  IconWifi,
  IconBike,
  IconCar,
  IconUsers,
  IconMapPin,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { EstablecimientoDetalle as EstablecimientoDetalleType } from "@/lib/queries";
import { toggleFavorito } from "@/lib/queries-client";

type TabId = "promos" | "menu" | "resenas" | "ubicacion";

const TABS: { id: TabId; label: string }[] = [
  { id: "promos", label: "Promos" },
  { id: "menu", label: "Menú" },
  { id: "resenas", label: "Reseñas" },
  { id: "ubicacion", label: "Ubicación" },
];

const PROMO_TIPO_LABEL: Record<string, string> = {
  happy_hour: "Happy hour",
  hora_valle: "Hora valle",
  anti_desperdicio: "Anti-desperdicio",
  "2x1": "2x1",
  onces: "Onces",
  libre: "Descuento",
};

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

export function EstablecimientoDetalle({
  detalle,
  userId,
  esFavoritoInicial,
}: {
  detalle: EstablecimientoDetalleType;
  userId: string | null;
  esFavoritoInicial: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("promos");
  const [fav, setFav] = useState(esFavoritoInicial);
  const [favLoading, setFavLoading] = useState(false);

  async function onToggleFav() {
    if (!userId) {
      router.push(`/login?next=${encodeURIComponent(`/establecimiento/${detalle.id}`)}`);
      return;
    }
    setFavLoading(true);
    const next = !fav;
    setFav(next);
    await toggleFavorito(userId, detalle.id, next);
    setFavLoading(false);
  }

  const servicios = [
    detalle.enSitio && { icon: IconArmchair, label: "En sitio" },
    detalle.paraLlevar && { icon: IconShoppingBag, label: "Para llevar" },
    detalle.wifi && { icon: IconWifi, label: "WiFi" },
    { icon: IconBike, label: "Domicilio", off: !detalle.domicilio },
    { icon: IconCar, label: "Parqueadero", off: !detalle.parqueadero },
    detalle.capacidad && { icon: IconUsers, label: `Cap. ${detalle.capacidad}` },
  ].filter(Boolean) as { icon: typeof IconArmchair; label: string; off?: boolean }[];

  return (
    <>
      <div className="relative flex h-[180px] flex-shrink-0 items-center justify-center text-6xl" style={{ background: "linear-gradient(135deg,#1B5E20,#4CAF50)" }}>
        <span>{detalle.emoji}</span>
        <button onClick={() => router.back()} className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-[var(--border-radius-md)] bg-black/35 text-white">
          <IconArrowLeft size={18} />
        </button>
        <button
          onClick={onToggleFav}
          disabled={favLoading}
          className="absolute right-[52px] top-3 flex h-8 w-8 items-center justify-center rounded-[var(--border-radius-md)] bg-black/35"
          style={{ color: fav ? "#EF4444" : "#fff" }}
        >
          <IconHeart size={18} fill={fav ? "#EF4444" : "none"} />
        </button>
        <button className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-[var(--border-radius-md)] bg-black/35 text-white">
          <IconShare size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto" style={{ background: "var(--color-background-primary)" }}>
        <div className="border-b px-4 py-3.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
          <div className="mb-1 text-lg font-medium italic">{detalle.nombre}</div>
          <div className="mb-2 text-xs" style={{ color: "var(--color-text-secondary)" }}>
            {detalle.tipo}
            {detalle.direccion ? ` · ${detalle.direccion}` : ""}
          </div>
          <div className="mb-2 flex flex-wrap items-center gap-4">
            {detalle.ratingPromedio != null ? (
              <span className="flex items-center gap-1 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                <IconStar size={13} color="#F59E0B" /> <strong className="text-[var(--color-text-primary)]">{detalle.ratingPromedio.toFixed(1)}</strong> ({detalle.totalEvaluaciones} reseñas)
              </span>
            ) : (
              <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                🆕 Sin reseñas aún
              </span>
            )}
          </div>
          {detalle.descripcion && (
            <p className="mb-2 text-xs leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
              {detalle.descripcion}
            </p>
          )}
          <div className="flex flex-wrap gap-1.5">
            {detalle.tiposCocina.map((t) => (
              <span key={t} className="rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-1 text-[10px] text-[#166534]">
                {t}
              </span>
            ))}
          </div>
        </div>

        {servicios.length > 0 && (
          <div className="flex gap-2 overflow-x-auto border-b px-4 py-2.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
            {servicios.map((s) => (
              <div
                key={s.label}
                className="flex flex-shrink-0 flex-col items-center gap-1 rounded-[var(--border-radius-md)] border px-2.5 py-1.5"
                style={{ background: "var(--color-background-secondary)", borderColor: "var(--color-border-tertiary)", opacity: s.off ? 0.4 : 1 }}
              >
                <s.icon size={16} color="var(--color-text-secondary)" />
                <span className="whitespace-nowrap text-[9px]" style={{ color: "var(--color-text-secondary)" }}>
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="sticky top-0 z-10 flex border-b" style={{ background: "var(--color-background-primary)", borderColor: "var(--color-border-tertiary)" }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex-1 border-b-2 py-2.5 text-center text-xs"
              style={tab === t.id ? { color: "#C8870A", borderColor: "#C8870A", fontWeight: 500 } : { color: "var(--color-text-secondary)", borderColor: "transparent" }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "promos" && (
          <div className="flex flex-col gap-2.5 px-4 py-3">
            {detalle.promos.length === 0 && (
              <p className="py-6 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                No hay promos activas en este momento.
              </p>
            )}
            {detalle.promos.map((promo) => {
              const pct = Math.round(((promo.precioOriginal - promo.precioHungry) / promo.precioOriginal) * 100);
              return (
                <div key={promo.id} className="overflow-hidden rounded-[var(--border-radius-lg)] border" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <div className="flex items-center gap-2 px-3 py-2.5" style={{ background: "var(--color-background-secondary)" }}>
                    <span className="text-xl">🍽️</span>
                    <div className="flex-1">
                      <div className="text-xs font-medium">{promo.nombre}</div>
                      <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        {PROMO_TIPO_LABEL[promo.tipo] ?? promo.tipo}
                      </div>
                    </div>
                    {promo.soloPremium && <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-medium text-[#92400E]">Solo Premium</span>}
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] line-through" style={{ color: "var(--color-text-secondary)" }}>
                        {fmt(promo.precioOriginal)}
                      </span>
                      <span className="text-base font-medium text-[#C8870A]">{fmt(promo.precioHungry)}</span>
                      <span className="rounded-full bg-[#F0FDF4] px-1.5 py-0.5 text-[10px] text-[#166534]">-{pct}%</span>
                    </div>
                    <Link href={`/pago/${promo.id}`} className="rounded-[var(--border-radius-md)] bg-[#C8870A] px-4 py-1.5 text-xs text-white">
                      Comprar
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "menu" && (
          <div className="flex flex-col gap-2 px-4 py-3">
            {detalle.platosPorCategoria.length === 0 && (
              <p className="py-6 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Este establecimiento aún no publicó su menú.
              </p>
            )}
            {detalle.platosPorCategoria.map((cat) => (
              <div key={cat.categoria}>
                <div className="mt-1 text-xs font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                  {cat.categoria}
                </div>
                {cat.platos.map((p) => (
                  <div key={p.id} className="flex items-center gap-2.5 border-b py-2" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <div className="w-10 flex-shrink-0 text-center text-2xl">{p.emoji}</div>
                    <div className="flex-1">
                      <div className="text-xs font-medium">{p.nombre}</div>
                      {p.descripcion && (
                        <div className="mt-0.5 text-[10px] leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                          {p.descripcion}
                        </div>
                      )}
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <div className="text-[13px] font-medium text-[#C8870A]">{fmt(p.precio)}</div>
                      {p.precioOriginal != null && p.precioOriginal !== p.precio && (
                        <div className="text-[10px] line-through" style={{ color: "var(--color-text-secondary)" }}>
                          {fmt(p.precioOriginal)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {tab === "resenas" && (
          <div className="flex flex-col gap-3 px-4 py-3">
            {detalle.evaluaciones.length === 0 && (
              <p className="py-6 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Aún no hay reseñas para este establecimiento.
              </p>
            )}
            {detalle.evaluaciones.map((r) => (
              <div key={r.id} className="border-b pb-2.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs text-amber-500">{"★".repeat(r.estrellas)}</span>
                  <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                    {new Date(r.createdAt).toLocaleDateString("es-CO")}
                  </span>
                </div>
                {r.comentario && (
                  <p className="text-[11px] leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                    &ldquo;{r.comentario}&rdquo;
                  </p>
                )}
                {r.tags.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {r.tags.map((t) => (
                      <span key={t} className="rounded-full bg-[var(--color-background-secondary)] px-1.5 py-0.5 text-[9px]" style={{ color: "var(--color-text-secondary)" }}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                {r.respuestaAnfitrion && (
                  <div className="mt-1.5 rounded-[var(--border-radius-md)] bg-[var(--color-background-secondary)] p-2 text-[11px]">
                    <span className="font-medium">Respuesta del anfitrión: </span>
                    {r.respuestaAnfitrion}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "ubicacion" && (
          <div className="flex flex-col gap-3 px-4 py-3">
            <div className="flex flex-col items-center justify-center gap-1.5 rounded-[var(--border-radius-lg)] border bg-[var(--color-background-secondary)] py-6" style={{ borderColor: "var(--color-border-tertiary)" }}>
              <IconMapPin size={28} color="#C8870A" />
              <div className="text-center text-xs leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                {detalle.direccion ?? "Dirección no publicada"}
                <br />
                Chapinero, Bogotá
              </div>
            </div>
            {detalle.idiomas.length > 0 && (
              <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                Idiomas: {detalle.idiomas.join(" · ")}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
