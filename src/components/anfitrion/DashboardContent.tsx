"use client";

import { IconShare, IconPlus, IconSparkles, IconBrandWhatsapp, IconBrandInstagram, IconBrandFacebook, IconCopy } from "@tabler/icons-react";
import { useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, Toggle } from "@/components/anfitrion/ui";
import type { KpisHoy, MiEstablecimiento, PlatoAnfitrion, PromoAnfitrion } from "@/lib/queries-anfitrion";
import { togglePlatoDisponible, togglePromoActiva } from "@/lib/queries-anfitrion-client";

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

export function DashboardContent({
  establecimiento,
  platos: platosIniciales,
  promos: promosIniciales,
  kpis,
}: {
  establecimiento: MiEstablecimiento;
  platos: PlatoAnfitrion[];
  promos: PromoAnfitrion[];
  kpis: KpisHoy;
}) {
  const [promos, setPromos] = useState(promosIniciales.slice(0, 3));
  const [platos, setPlatos] = useState(platosIniciales.slice(0, 4));
  const [aviso, setAviso] = useState("");
  const [avisoPublicado, setAvisoPublicado] = useState(false);

  const porRecibir = kpis.ventasHoy - kpis.comisionHoy;

  async function onTogglePromo(i: number) {
    const p = promos[i];
    setPromos((prev) => prev.map((x, xi) => (xi === i ? { ...x, activa: !x.activa } : x)));
    await togglePromoActiva(p.id, !p.activa);
  }

  async function onTogglePlato(i: number) {
    const p = platos[i];
    setPlatos((prev) => prev.map((x, xi) => (xi === i ? { ...x, disponible: !x.disponible } : x)));
    await togglePlatoDisponible(p.id, !p.disponible);
  }

  function publicarAviso() {
    if (!aviso.trim()) return;
    setAvisoPublicado(true);
    setTimeout(() => setAvisoPublicado(false), 2000);
  }

  return (
    <>
      <TopBar title={`Hola, ${establecimiento.nombre}`} sub="Panel de hoy" notif right={<Btn variant="primary"><IconShare size={14} /> Compartir promo ↗</Btn>} />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
        <div className="grid grid-cols-4 gap-2.5">
          <Kpi label="Ventas hoy" val={fmt(kpis.ventasHoy)} delta={`${kpis.pedidosHoy} pedidos confirmados`} />
          <Kpi label="Comensales hoy" val={String(kpis.comensalesUnicos)} delta="Comensales únicos" />
          <Kpi label="Comisión Hungry" val={fmt(kpis.comisionHoy)} delta={`${establecimiento.comisionPct}% · Plan ${establecimiento.planNombre}`} neutral />
          <Kpi label="Por recibir hoy" val={fmt(porRecibir)} delta="Transferencia automática 8pm" />
        </div>

        <div className="grid gap-3.5" style={{ gridTemplateColumns: "1.4fr 1fr" }}>
          <Card title="Mis promociones activas" action={<Link href="/anfitrion/promociones" className="flex items-center gap-1 text-[11px] text-[#C8870A]"><IconPlus size={12} /> Nueva ↗</Link>}>
            {promos.length === 0 && (
              <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Aún no tienes promociones. <Link href="/anfitrion/promociones" className="text-[#C8870A]">Crea la primera →</Link>
              </p>
            )}
            <div className="flex flex-col gap-2">
              {promos.map((p, i) => (
                <div key={p.id} className="flex items-center gap-2.5 rounded-lg border p-2.5" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                  <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ background: p.activa ? "#22C55E" : "#6B7280" }} />
                  <div className="flex-1">
                    <div className="text-xs font-medium">{p.nombre}</div>
                    <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {fmt(p.precioHungry)} · {p.vendidosHoy} vendidos hoy
                    </div>
                  </div>
                  <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium" style={p.activa ? { background: "#F0FDF4", color: "#166534" } : { background: "#F3F4F6", color: "#6B7280" }}>
                    {p.activa ? "Activa" : "Pausada"}
                  </span>
                  <Toggle on={p.activa} onChange={() => onTogglePromo(i)} />
                </div>
              ))}
            </div>
          </Card>

          <Card title="Ingresos por promo hoy">
            {promos.every((p) => p.vendidosHoy === 0) ? (
              <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Todavía no hay ventas hoy.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {promos.map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-xs">
                    <span>{p.nombre}</span>
                    <span className="font-medium text-[#C8870A]">{fmt(p.ingresosHoy)}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-2 flex justify-between border-t pt-2 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)" }}>
              <span style={{ color: "var(--color-text-secondary)" }}>Total hoy</span>
              <span className="font-medium">{fmt(kpis.ventasHoy)}</span>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-3 gap-3.5">
          <Card title="Menú de hoy" action={<Link href="/anfitrion/menu" className="text-[11px] text-[#C8870A]">Ver todo ↗</Link>}>
            {platos.length === 0 && (
              <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Aún no tienes platos. <Link href="/anfitrion/menu" className="text-[#C8870A]">Agrega el primero →</Link>
              </p>
            )}
            <div className="flex flex-col">
              {platos.map((p, i) => (
                <div key={p.id} className="flex items-center gap-2.5 border-b py-2 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <span className="w-8 flex-shrink-0 text-center text-lg">{p.emoji}</span>
                  <div className="flex-1">
                    <div className="text-xs font-medium">{p.nombre}</div>
                    <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                      {p.precioOriginal ? `${fmt(p.precioOriginal)} → ` : ""}
                      {fmt(p.precio)}
                    </div>
                  </div>
                  <Toggle on={p.disponible} onChange={() => onTogglePlato(i)} />
                </div>
              ))}
            </div>
          </Card>

          <Card title="Aviso del día">
            <div className="flex items-center gap-2 rounded-lg border p-2.5" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
              <input value={aviso} onChange={(e) => setAviso(e.target.value)} placeholder="Ej: Hoy tenemos cazuela de mariscos especial..." className="flex-1 bg-transparent text-xs outline-none" />
            </div>
            <div className="mt-2 flex gap-1.5">
              <Btn variant="primary" onClick={publicarAviso}>
                {avisoPublicado ? "✓ Publicado" : "Publicar aviso"}
              </Btn>
              <Btn>
                <IconSparkles size={12} /> Generar con IA
              </Btn>
            </div>
            <p className="mt-2 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
              El aviso todavía no se guarda (falta modelar avisos en el schema) — próximamente.
            </p>
          </Card>

          <Card title="Mi suscripción">
            <div className="mb-2.5 flex items-center gap-2">
              <span className="rounded-full px-2.5 py-1 text-[11px] font-medium" style={{ background: "#DBEAFE", color: "#1E40AF" }}>
                Plan {establecimiento.planNombre}
              </span>
            </div>
            <StatRow label="Precio/mes" value={fmt(establecimiento.precioMensual)} />
            <StatRow label="Promos simultáneas" value={establecimiento.maxPromosSimultaneas != null ? `${promos.length} de ${establecimiento.maxPromosSimultaneas}` : "Ilimitadas"} />
            <StatRow label="Comisión sobre ventas" value={`${establecimiento.comisionPct}%`} last />
            {establecimiento.planId !== "pro" && (
              <div className="mt-2 rounded-lg border p-2.5" style={{ borderColor: "#FCD34D", background: "#FFFBEB" }}>
                <div className="mb-1.5 text-[11px]" style={{ color: "#78350F" }}>
                  Sube a Pro y paga solo 4% de comisión + analytics avanzado de comportamiento.
                </div>
                <Link href="/anfitrion/suscripcion" className="block w-full rounded-md bg-[#C8870A] py-1.5 text-center text-[11px] text-white">
                  Ver plan Pro →
                </Link>
              </div>
            )}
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

function Kpi({ label, val, delta, neutral }: { label: string; val: string; delta: string; neutral?: boolean }) {
  return (
    <div className="rounded-lg p-3.5" style={{ background: "var(--color-background-secondary)" }}>
      <div className="mb-1 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </div>
      <div className="font-serif text-[22px] italic leading-none">{val}</div>
      <div className="mt-1 text-[10px]" style={{ color: neutral ? "var(--color-text-secondary)" : "#16A34A" }}>
        {delta}
      </div>
    </div>
  );
}

function StatRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex justify-between py-1 text-[11px] ${last ? "" : "border-b"}`} style={{ borderColor: "var(--color-border-tertiary)" }}>
      <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
      <span style={{ fontWeight: 500 }}>{value}</span>
    </div>
  );
}
