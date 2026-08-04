"use client";

import { IconShare, IconPlus, IconSparkles, IconBrandWhatsapp, IconBrandInstagram, IconBrandFacebook, IconCopy } from "@tabler/icons-react";
import { useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, Toggle } from "@/components/anfitrion/ui";

const KPIS = [
  { label: "Ventas hoy", val: "$142.000", delta: "↑ +$28.000 vs ayer", tone: "up" },
  { label: "Comensales hoy", val: "23", delta: "↑ +5 vs ayer", tone: "up" },
  { label: "Comisión Hungry", val: "$7.100", delta: "5% · Plan Estándar", tone: "neutral" },
  { label: "Por recibir hoy", val: "$134.900", delta: "Transferencia automática 8pm", tone: "up" },
] as const;

const VENTAS_SEMANA = [
  { d: "L", h: 45 },
  { d: "M", h: 62 },
  { d: "X", h: 55 },
  { d: "J", h: 80 },
  { d: "V", h: 70 },
  { d: "S", h: 90, hoy: true },
  { d: "D", h: 20, proyectado: true },
];

interface PromoDash {
  nombre: string;
  meta: string;
  status: "Activa" | "Programada" | "En espera";
  tone: "verde" | "azul" | "gris";
  on: boolean;
}

const PROMOS_INICIALES: PromoDash[] = [
  { nombre: "Almuerzo ejecutivo", meta: "$18.000 · hasta las 3pm · 12 cupos", status: "Activa", tone: "verde", on: true },
  { nombre: "Hora valle — 2pm a 4pm", meta: "20% off · inicia en 1h 20min", status: "Programada", tone: "azul", on: true },
  { nombre: "Promo anti-desperdicio", meta: "Se activa a las 7pm si quedan platos", status: "En espera", tone: "gris", on: false },
];

interface PlatoHoy {
  emoji: string;
  nombre: string;
  precio: string;
  on: boolean;
}

const PLATOS_HOY: PlatoHoy[] = [
  { emoji: "🍲", nombre: "Bandeja paisa", precio: "$22.000 → $18.000", on: true },
  { emoji: "🍜", nombre: "Sopa de res", precio: "$12.000 → $10.000", on: true },
  { emoji: "🥗", nombre: "Ensalada del día", precio: "$8.000 → $7.000", on: true },
  { emoji: "☕", nombre: "Jugo + café", precio: "$5.000 → $4.500", on: false },
];

export default function AnfitrionDashboard() {
  const [promos, setPromos] = useState(PROMOS_INICIALES);
  const [platos, setPlatos] = useState(PLATOS_HOY);
  const [aviso, setAviso] = useState("");
  const [avisoPublicado, setAvisoPublicado] = useState(false);

  function publicarAviso() {
    if (!aviso.trim()) return;
    setAvisoPublicado(true);
    setTimeout(() => setAvisoPublicado(false), 2000);
  }

  return (
    <>
      <TopBar
        title="Buenos días, Doña Rosa"
        sub="Lunes 19 de mayo · Chapinero, Bogotá"
        notif
        right={
          <Btn variant="primary">
            <IconShare size={14} /> Compartir promo ↗
          </Btn>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
        <div className="grid grid-cols-4 gap-2.5">
          {KPIS.map((k) => (
            <div key={k.label} className="rounded-lg p-3.5" style={{ background: "var(--color-background-secondary)" }}>
              <div className="mb-1 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                {k.label}
              </div>
              <div className="font-serif text-[22px] italic leading-none">{k.val}</div>
              <div className="mt-1 text-[10px]" style={{ color: k.tone === "up" ? "#16A34A" : "var(--color-text-secondary)" }}>
                {k.delta}
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-3.5" style={{ gridTemplateColumns: "1.4fr 1fr" }}>
          <Card title="Mis promociones activas" action={<Link href="/anfitrion/promociones" className="flex items-center gap-1 text-[11px] text-[#C8870A]"><IconPlus size={12} /> Nueva ↗</Link>}>
            <div className="flex flex-col gap-2">
              {promos.map((p, i) => (
                <div key={p.nombre} className="flex items-center gap-2.5 rounded-lg border p-2.5" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                  <span
                    className="h-2 w-2 flex-shrink-0 rounded-full"
                    style={{ background: p.tone === "verde" ? "#22C55E" : p.tone === "azul" ? "#F59E0B" : "#6B7280" }}
                  />
                  <div className="flex-1">
                    <div className="text-xs font-medium">{p.nombre}</div>
                    <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {p.meta}
                    </div>
                  </div>
                  <span
                    className="whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={
                      p.status === "Activa"
                        ? { background: "#F0FDF4", color: "#166534" }
                        : p.status === "Programada"
                          ? { background: "#EFF6FF", color: "#1E40AF" }
                          : { background: "#F3F4F6", color: "#6B7280" }
                    }
                  >
                    {p.status}
                  </span>
                  <Toggle
                    on={p.on}
                    onChange={(next) => setPromos((prev) => prev.map((x, xi) => (xi === i ? { ...x, on: next } : x)))}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card title="Ventas esta semana">
            <div className="flex h-20 items-end gap-1.5">
              {VENTAS_SEMANA.map((v) => (
                <div key={v.d} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t"
                    style={{
                      height: `${v.h}%`,
                      background: v.hoy ? "#C8870A" : "#D4A017",
                      opacity: v.hoy ? 1 : v.proyectado ? 0.3 : 0.6,
                      border: v.proyectado ? "1px dashed #C8870A" : undefined,
                      minHeight: 4,
                    }}
                  />
                  <span className="text-[9px]" style={{ color: "var(--color-text-secondary)", fontWeight: v.hoy ? 600 : 400 }}>
                    {v.d}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between border-t pt-2 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)" }}>
              <span style={{ color: "var(--color-text-secondary)" }}>Total semana</span>
              <span className="font-medium">$842.000</span>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-3 gap-3.5">
          <Card title="Menú de hoy" action={<Link href="/anfitrion/menu" className="text-[11px] text-[#C8870A]">Ver todo ↗</Link>}>
            <div className="flex flex-col">
              {platos.map((p, i) => (
                <div key={p.nombre} className="flex items-center gap-2.5 border-b py-2 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <span className="w-8 flex-shrink-0 text-center text-lg">{p.emoji}</span>
                  <div className="flex-1">
                    <div className="text-xs font-medium">{p.nombre}</div>
                    <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                      {p.precio}
                    </div>
                  </div>
                  <Toggle on={p.on} onChange={(next) => setPlatos((prev) => prev.map((x, xi) => (xi === i ? { ...x, on: next } : x)))} />
                </div>
              ))}
            </div>
          </Card>

          <Card title="Aviso del día">
            <div className="flex items-center gap-2 rounded-lg border p-2.5" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
              <input
                value={aviso}
                onChange={(e) => setAviso(e.target.value)}
                placeholder="Ej: Hoy tenemos cazuela de mariscos especial..."
                className="flex-1 bg-transparent text-xs outline-none"
              />
            </div>
            <div className="mt-2 flex gap-1.5">
              <Btn variant="primary" onClick={publicarAviso}>
                {avisoPublicado ? "✓ Publicado" : "Publicar aviso"}
              </Btn>
              <Btn>
                <IconSparkles size={12} /> Generar con IA
              </Btn>
            </div>
            <div className="mt-3.5">
              <div className="mb-2 text-[11px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                Mi visibilidad hoy
              </div>
              <StatRow label="Vistas al perfil" value="184" />
              <StatRow label="Clics en promos" value="67" />
              <StatRow label="Conversión" value="34%" color="#166534" />
              <StatRow label="Posición en búsqueda" value="#2 en Chapinero" last />
            </div>
          </Card>

          <Card title="Mi suscripción">
            <div className="mb-2.5 flex items-center gap-2">
              <span className="rounded-full px-2.5 py-1 text-[11px] font-medium" style={{ background: "#DBEAFE", color: "#1E40AF" }}>
                Plan Estándar
              </span>
              <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                Trial · 38 días restantes gratis
              </span>
            </div>
            <StatRow label="Precio/mes" value="$69.900" />
            <StatRow label="Inicio de cobro" value="Jul 2025" />
            <StatRow label="Promos simultáneas" value="5 de 5 usadas" />
            <StatRow label="Comisión sobre ventas" value="5%" last />
            <div className="mt-2 rounded-lg border p-2.5" style={{ borderColor: "#FCD34D", background: "#FFFBEB" }}>
              <div className="mb-1.5 text-[11px]" style={{ color: "#78350F" }}>
                Sube a Pro y paga solo 4% de comisión + analytics avanzado de comportamiento.
              </div>
              <Link href="/anfitrion/suscripcion" className="block w-full rounded-md bg-[#C8870A] py-1.5 text-center text-[11px] text-white">
                Ver plan Pro →
              </Link>
            </div>
          </Card>
        </div>

        <Card>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
              Compartir mis promos
            </span>
            <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
              Lleva más comensales gratis con tus redes
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Btn>
              <IconBrandWhatsapp size={14} /> WhatsApp
            </Btn>
            <Btn>
              <IconBrandInstagram size={14} /> Instagram
            </Btn>
            <Btn>
              <IconBrandFacebook size={14} /> Facebook
            </Btn>
            <Btn>
              <IconCopy size={14} /> Copiar link
            </Btn>
            <Btn variant="ai">
              <IconSparkles size={14} /> Generar con IA ↗
            </Btn>
          </div>
        </Card>
      </div>
    </>
  );
}

function StatRow({ label, value, color, last }: { label: string; value: string; color?: string; last?: boolean }) {
  return (
    <div className={`flex justify-between py-1 text-[11px] ${last ? "" : "border-b"}`} style={{ borderColor: "var(--color-border-tertiary)" }}>
      <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
      <span style={{ fontWeight: 500, color }}>{value}</span>
    </div>
  );
}
