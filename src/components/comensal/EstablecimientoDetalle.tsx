"use client";

import {
  IconArrowLeft,
  IconHeart,
  IconShare,
  IconWalk,
  IconStar,
  IconArmchair,
  IconShoppingBag,
  IconWifi,
  IconBike,
  IconCar,
  IconUsers,
  IconLock,
  IconMapPin,
  IconNavigation,
  IconBrandWhatsapp,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type TabId = "promos" | "menu" | "horarios" | "resenas" | "ubicacion";

const TABS: { id: TabId; label: string }[] = [
  { id: "promos", label: "Promos" },
  { id: "menu", label: "Menú" },
  { id: "horarios", label: "Horarios" },
  { id: "resenas", label: "Reseñas" },
  { id: "ubicacion", label: "Ubicación" },
];

const MENU = [
  {
    categoria: "Platos fuertes",
    platos: [
      { emoji: "🥘", nombre: "Bandeja verde", desc: "Frijoles, arroz integral, aguacate, plátano y proteína vegetal", precio: "$15.300", orig: "$18.000" },
      { emoji: "🍛", nombre: "Curry de lentejas", desc: "Lentejas rojas, leche de coco, jengibre y arroz basmati", precio: "$16.150", orig: "$19.000" },
      { emoji: "🌮", nombre: "Tacos de champiñón", desc: "Champiñones salteados, guacamole y pico de gallo en tortilla de maíz", precio: "$14.450", orig: "$17.000" },
    ],
  },
  {
    categoria: "Ensaladas",
    platos: [{ emoji: "🥗", nombre: "Ensalada de quinoa", desc: "Quinoa, espinaca, tomate cherry, nueces y aderezo de limón", precio: "$12.750", orig: "$15.000" }],
  },
  {
    categoria: "Bebidas",
    platos: [{ emoji: "🥤", nombre: "Jugo verde detox", desc: "Espinaca, manzana verde, jengibre y pepino", precio: "$6.800", orig: "$8.000" }],
  },
];

const HORARIOS = [
  { dia: "Lunes", hora: "8:00am – 4:00pm" },
  { dia: "Martes (mañana)", hora: "8:00am – 4:00pm", hoy: true },
  { dia: "Miércoles", hora: "8:00am – 4:00pm" },
  { dia: "Jueves", hora: "8:00am – 4:00pm" },
  { dia: "Viernes", hora: "8:00am – 5:00pm" },
  { dia: "Sábado", hora: "9:00am – 3:00pm" },
  { dia: "Domingo", hora: "Cerrado", cerrado: true },
];

const RESENAS = [
  { autor: "María F. López", fecha: "Hace 2 días", estrellas: 5, texto: "Excelente opción vegetariana en Chapinero. La bandeja verde está deliciosa y muy completa. El precio en hungry. es mucho mejor que ir directo." },
  { autor: "Juan P. Mora", fecha: "Hace 5 días", estrellas: 5, texto: "El curry de lentejas es increíble. Porciones generosas y muy buen servicio. Volveré seguido." },
  { autor: "Valentina R.", fecha: "Hace 1 semana", estrellas: 4, texto: "Muy buena comida pero el servicio fue un poco lento ese día. La ensalada de quinoa es mi favorita." },
];

export function EstablecimientoDetalle({ nombre }: { nombre: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("promos");
  const [fav, setFav] = useState(false);

  return (
    <>
      <div className="relative flex h-[180px] flex-shrink-0 items-center justify-center text-6xl" style={{ background: "linear-gradient(135deg,#1B5E20,#4CAF50)" }}>
        <span>🌱</span>
        <button onClick={() => router.back()} className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-[var(--border-radius-md)] bg-black/35 text-white">
          <IconArrowLeft size={18} />
        </button>
        <button onClick={() => setFav((f) => !f)} className="absolute right-[52px] top-3 flex h-8 w-8 items-center justify-center rounded-[var(--border-radius-md)] bg-black/35" style={{ color: fav ? "#EF4444" : "#fff" }}>
          <IconHeart size={18} fill={fav ? "#EF4444" : "none"} />
        </button>
        <button className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-[var(--border-radius-md)] bg-black/35 text-white">
          <IconShare size={18} />
        </button>
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <span className="rounded-full bg-red-500/90 px-4.5 py-1.5 text-[13px] font-medium text-white">🔴 Cerrado ahora · Abre mañana 8am</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto" style={{ background: "var(--color-background-primary)" }}>
        <div className="border-b px-4 py-3.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
          <div className="mb-1 text-lg font-medium italic">{nombre}</div>
          <div className="mb-2 text-xs" style={{ color: "var(--color-text-secondary)" }}>
            Restaurante vegetariano · Calle 63 #7-21, Chapinero
          </div>
          <div className="mb-2 flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
              <IconWalk size={13} /> 14 min caminando
            </span>
            <span className="flex items-center gap-1 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
              <IconStar size={13} color="#F59E0B" /> <strong className="text-[var(--color-text-primary)]">4.6</strong> (87 reseñas)
            </span>
            <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
              $$
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["🌿 Vegetariana", "🌱 Vegana"].map((t) => (
              <span key={t} className="rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-1 text-[10px] text-[#166534]">
                {t}
              </span>
            ))}
            {["Sin gluten", "Criolla", "WiFi", "Para llevar"].map((t) => (
              <span
                key={t}
                className="rounded-full border px-2 py-1 text-[10px]"
                style={{ background: "var(--color-background-secondary)", borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto border-b px-4 py-2.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
          {[
            { icon: IconArmchair, label: "En sitio" },
            { icon: IconShoppingBag, label: "Para llevar" },
            { icon: IconWifi, label: "WiFi" },
            { icon: IconBike, label: "Sin domicilio", off: true },
            { icon: IconCar, label: "Sin parqueadero", off: true },
            { icon: IconUsers, label: "Cap. 30" },
          ].map((s) => (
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
            <div className="flex items-center gap-2 rounded-[var(--border-radius-lg)] bg-[#FFFBEB] px-3 py-2.5 text-[11px] text-[#78350F]">
              <IconLock size={16} className="flex-shrink-0" />
              <span>
                Este establecimiento está <strong>cerrado ahora</strong>. Las promos se activan mañana a las 8am.
              </span>
            </div>

            <div className="overflow-hidden rounded-[var(--border-radius-lg)] border opacity-60" style={{ borderColor: "var(--color-border-tertiary)" }}>
              <div className="flex items-center gap-2 px-3 py-2.5" style={{ background: "var(--color-background-secondary)" }}>
                <span className="text-xl">🍽️</span>
                <div className="flex-1">
                  <div className="text-xs font-medium">Almuerzo ejecutivo vegetariano</div>
                  <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                    Lun–Vie · 12pm–3pm · Cupos ilimitados
                  </div>
                </div>
                <span className="rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-medium text-[#6B7280]">Mañana</span>
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] line-through" style={{ color: "var(--color-text-secondary)" }}>
                    $18.000
                  </span>
                  <span className="text-base font-medium text-[#C8870A]">$15.000</span>
                  <span className="rounded-full bg-[#F0FDF4] px-1.5 py-0.5 text-[10px] text-[#166534]">-17%</span>
                </div>
                <button disabled className="rounded-[var(--border-radius-md)] bg-[var(--color-background-secondary)] px-4 py-1.5 text-xs text-[var(--color-text-secondary)]">
                  Cerrado
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-[var(--border-radius-lg)] border opacity-60" style={{ borderColor: "var(--color-border-tertiary)" }}>
              <div className="flex items-center gap-2 px-3 py-2.5" style={{ background: "var(--color-background-secondary)" }}>
                <span className="text-xl">💎</span>
                <div className="flex-1">
                  <div className="text-xs font-medium">Hora valle Premium</div>
                  <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                    Todos los días · 2pm–4pm
                  </div>
                </div>
                <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-medium text-[#92400E]">Solo Premium</span>
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] line-through" style={{ color: "var(--color-text-secondary)" }}>
                    $18.000
                  </span>
                  <span className="text-base font-medium text-[#C8870A]">$14.400</span>
                  <span className="rounded-full bg-[#F0FDF4] px-1.5 py-0.5 text-[10px] text-[#166534]">-20%</span>
                </div>
                <button className="rounded-[var(--border-radius-md)] bg-[#C8870A] px-4 py-1.5 text-xs text-white">Desbloquear ↗</button>
              </div>
            </div>
          </div>
        )}

        {tab === "menu" && (
          <div className="flex flex-col gap-2 px-4 py-3">
            <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
              Precios en hungry. · Precio local entre paréntesis
            </div>
            {MENU.map((cat) => (
              <div key={cat.categoria}>
                <div className="mt-1 text-xs font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                  {cat.categoria}
                </div>
                {cat.platos.map((p) => (
                  <div key={p.nombre} className="flex items-center gap-2.5 border-b py-2" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <div className="w-10 flex-shrink-0 text-center text-2xl">{p.emoji}</div>
                    <div className="flex-1">
                      <div className="text-xs font-medium">{p.nombre}</div>
                      <div className="mt-0.5 text-[10px] leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                        {p.desc}
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <div className="text-[13px] font-medium text-[#C8870A]">{p.precio}</div>
                      <div className="text-[10px] line-through" style={{ color: "var(--color-text-secondary)" }}>
                        {p.orig}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {tab === "horarios" && (
          <div className="flex flex-col gap-3 px-4 py-3">
            <div className="flex items-center gap-1.5 rounded-[var(--border-radius-md)] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[11px] text-[#991B1B]">
              Cerrado ahora · Abre mañana martes a las 8:00am
            </div>
            <div>
              {HORARIOS.map((h) => (
                <div
                  key={h.dia}
                  className="flex justify-between border-b py-1.5 text-xs"
                  style={{ borderColor: "var(--color-border-tertiary)", background: h.hoy ? "var(--color-background-secondary)" : undefined }}
                >
                  <span style={h.hoy ? { fontWeight: 500 } : { color: "var(--color-text-secondary)" }}>{h.dia}</span>
                  <span style={h.cerrado ? { color: "#EF4444" } : h.hoy ? { color: "#C8870A", fontWeight: 500 } : { fontWeight: 500 }}>{h.hora}</span>
                </div>
              ))}
            </div>
            <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
              Idiomas: Español · English
            </div>
          </div>
        )}

        {tab === "resenas" && (
          <div className="flex flex-col gap-3 px-4 py-3">
            <div className="flex items-center gap-3 rounded-[var(--border-radius-lg)] bg-[var(--color-background-secondary)] p-2.5">
              <div>
                <div className="text-[28px] font-medium italic text-[#C8870A]">4.6</div>
                <div className="text-base text-amber-500">★★★★★</div>
                <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                  87 reseñas verificadas
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-1">
                {[
                  { s: 5, pct: 65, n: 57 },
                  { s: 4, pct: 25, n: 22 },
                  { s: 3, pct: 8, n: 7 },
                  { s: 2, pct: 1, n: 1 },
                ].map((r) => (
                  <div key={r.s} className="flex items-center gap-1.5 text-[10px]">
                    <span className="w-3.5" style={{ color: "var(--color-text-secondary)" }}>
                      {r.s}
                    </span>
                    <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-[var(--color-background-primary)]">
                      <div className="h-full rounded-full bg-amber-500" style={{ width: `${r.pct}%` }} />
                    </div>
                    <span style={{ color: "var(--color-text-secondary)" }}>{r.n}</span>
                  </div>
                ))}
              </div>
            </div>
            {RESENAS.map((r) => (
              <div key={r.autor} className="border-b pb-2.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-medium">{r.autor}</span>
                  <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                    {r.fecha}
                  </span>
                </div>
                <div className="mb-1 text-xs text-amber-500">{"★".repeat(r.estrellas)}</div>
                <p className="text-[11px] leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                  &ldquo;{r.texto}&rdquo;
                </p>
                <span className="mt-1 inline-block rounded-full bg-[#EFF6FF] px-1.5 py-0.5 text-[9px] text-[#1E40AF]">✓ Compra verificada</span>
              </div>
            ))}
          </div>
        )}

        {tab === "ubicacion" && (
          <div className="flex flex-col gap-3 px-4 py-3">
            <div className="flex flex-col items-center justify-center gap-1.5 rounded-[var(--border-radius-lg)] border bg-[var(--color-background-secondary)] py-6" style={{ borderColor: "var(--color-border-tertiary)" }}>
              <IconMapPin size={28} color="#C8870A" />
              <div className="text-center text-xs leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                Calle 63 #7-21
                <br />
                Chapinero, Bogotá
                <br />
                <span className="text-[#C8870A]">14 min caminando desde tu ubicación</span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5 text-xs">
              <div className="flex items-center gap-2 border-b py-2" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <IconMapPin size={16} color="var(--color-text-secondary)" /> Frente al Parque de Lourdes · Edificio con fachada verde
              </div>
              <div className="flex items-center gap-2 border-b py-2" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <IconCar size={16} color="var(--color-text-secondary)" /> Parqueadero más cercano: Carrera 7 con Calle 62 (2 min)
              </div>
              <div className="flex items-center gap-2 py-2">
                🚌 TransMilenio: Estación Calle 63 (5 min caminando)
              </div>
            </div>
            <button
              className="flex w-full items-center justify-center gap-1.5 rounded-[var(--border-radius-lg)] border py-2.5 text-xs"
              style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
            >
              <IconNavigation size={15} /> Cómo llegar
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-shrink-0 gap-2 border-t px-4 py-3" style={{ background: "var(--color-background-primary)", borderColor: "var(--color-border-tertiary)" }}>
        <Link
          href={`/pago/${encodeURIComponent(nombre)}`}
          className="flex-1 rounded-[var(--border-radius-lg)] bg-[#C8870A] py-3 text-center text-sm font-medium text-white"
        >
          Ver promos de mañana
        </Link>
        <button
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-[var(--border-radius-lg)] border"
          style={{ borderColor: "var(--color-border-tertiary)" }}
        >
          <IconBrandWhatsapp size={18} color="var(--color-text-secondary)" />
        </button>
      </div>
    </>
  );
}
