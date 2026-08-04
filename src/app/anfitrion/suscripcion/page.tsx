"use client";

import { IconGift, IconPlus, IconShieldCheck } from "@tabler/icons-react";
import { useState } from "react";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, HorizTabs } from "@/components/anfitrion/ui";

type TabId = "planes" | "multisede" | "pagos" | "metodos";

interface Plan {
  id: string;
  name: string;
  desc: string;
  precio: number;
  anual: number;
  popular?: boolean;
  actual?: boolean;
  comision: number;
  feats: { text: string; ok: boolean }[];
}

const PLANES: Plan[] = [
  {
    id: "gratis",
    name: "Gratuito",
    desc: "Solo presencia",
    precio: 0,
    anual: 0,
    comision: 7,
    feats: [
      { text: "Perfil básico", ok: true },
      { text: "Sin fotos de platos", ok: false },
      { text: "Sin promos", ok: false },
      { text: "Aparece al final", ok: false },
      { text: "Sin estadísticas", ok: false },
    ],
  },
  {
    id: "basico",
    name: "Básico",
    desc: "Para empezar",
    precio: 29900,
    anual: 299000,
    comision: 7,
    feats: [
      { text: "Perfil completo", ok: true },
      { text: "3 fotos de platos", ok: true },
      { text: "1 promo simultánea", ok: true },
      { text: "Estadísticas básicas", ok: true },
      { text: "Sin Analytics Pro", ok: false },
    ],
  },
  {
    id: "estandar",
    name: "Estándar",
    desc: "El más popular",
    precio: 69900,
    anual: 699000,
    popular: true,
    actual: true,
    comision: 5,
    feats: [
      { text: "Perfil completo", ok: true },
      { text: "15 fotos de platos", ok: true },
      { text: "5 promos simultáneas", ok: true },
      { text: "Promos exclusivas Premium", ok: true },
      { text: "Sin Analytics Pro", ok: false },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    desc: "Domina tu zona",
    precio: 129900,
    anual: 1299000,
    comision: 4,
    feats: [
      { text: "Perfil destacado", ok: true },
      { text: "Fotos ilimitadas", ok: true },
      { text: "Promos ilimitadas", ok: true },
      { text: "Promos exclusivas Premium", ok: true },
      { text: "Analytics Pro 🔥", ok: true },
    ],
  },
];

const MULTISEDE = [
  { n: "2 establecimientos", off: "10% off", ej: "Ej: 2×$69.900 → $125.820/mes" },
  { n: "3 establecimientos", off: "15% off", ej: "Ej: 3×$69.900 → $178.245/mes" },
  { n: "4 establecimientos", off: "20% off", ej: "Ej: 4×$69.900 → $223.680/mes" },
  { n: "5 o más", off: "25% off", ej: "Tope máximo", destacado: true },
];

const PAGOS = [
  { mes: "Mayo 2026", plan: "Plan Estándar — Trial", monto: "$0", tone: "trial" as const },
  { mes: "Junio 2026", plan: "Plan Estándar — Trial", monto: "$0", tone: "trial" as const },
  { mes: "Julio 2026", plan: "Plan Estándar", monto: "$69.900", tone: "pendiente" as const },
];

const METODOS = [
  { icon: "💳", nombre: "Tarjeta Visa ···· 4521", sub: "Vence 08/2027", principal: true },
  { icon: "📱", nombre: "Nequi", sub: "+57 310 555 0101", principal: false },
  { icon: "🏦", nombre: "PSE — Bancolombia", sub: "Cuenta de ahorros ···· 8821", principal: false },
];

function fmt(n: number) {
  return n === 0 ? "Gratis" : "$" + n.toLocaleString("es-CO");
}

export default function MiSuscripcionPage() {
  const [tab, setTab] = useState<TabId>("planes");
  const [anual, setAnual] = useState(false);

  return (
    <>
      <TopBar title="Mi suscripción" back />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-6">
        <div className="flex items-center justify-between gap-4 rounded-2xl p-5" style={{ background: "linear-gradient(135deg,#1C0A00,#3B1A06)" }}>
          <div className="flex flex-col gap-1.5">
            <div className="font-serif text-xl italic text-[#F5C842]">Plan Estándar</div>
            <span className="flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[11px] text-[#F5C842]" style={{ background: "rgba(245,200,66,.15)", border: "0.5px solid #F5C842" }}>
              <IconGift size={12} /> Trial gratuito activo
            </span>
            <div className="text-sm text-white/70">
              Primer cobro: <strong className="text-white">$69.900</strong> en julio 2026
            </div>
            <div className="mt-0.5 text-[11px] text-white/50">Comisión sobre ventas: 5% · 5 promos simultáneas</div>
          </div>
          <div className="flex flex-shrink-0 flex-col items-end gap-1">
            <div className="font-serif text-3xl italic text-[#F5C842]">38</div>
            <div className="text-[10px] text-white/50">días gratis restantes</div>
            <div className="mt-1 h-[5px] w-[120px] overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,.15)" }}>
              <div className="h-full rounded-full bg-[#F5C842]" style={{ width: "63%" }} />
            </div>
            <div className="text-[10px] text-white/40">23 de 60 días usados</div>
          </div>
        </div>

        <HorizTabs
          tabs={[
            { id: "planes", label: "Cambiar plan" },
            { id: "multisede", label: "Multisede" },
            { id: "pagos", label: "Historial de pagos" },
            { id: "metodos", label: "Métodos de pago" },
          ]}
          active={tab}
          onChange={setTab}
        />

        {tab === "planes" && (
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-3 rounded-xl border bg-white p-3.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
              <span className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Facturación:
              </span>
              <span className="text-xs" style={{ fontWeight: anual ? 400 : 500 }}>
                Mensual
              </span>
              <button onClick={() => setAnual((a) => !a)} className="relative h-5 w-9 flex-shrink-0 rounded-full transition-colors" style={{ background: anual ? "#5D2E0C" : "#D1D5DB" }}>
                <span className="absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white transition-all" style={{ left: anual ? 19 : 3 }} />
              </button>
              <span className="text-xs" style={{ fontWeight: anual ? 500 : 400 }}>
                Anual
              </span>
              <span className="rounded-full border px-2.5 py-1 text-[11px] font-medium transition-opacity" style={{ background: "#F0FDF4", color: "#166534", borderColor: "#BBF7D0", opacity: anual ? 1 : 0.4 }}>
                Paga 10 meses, usa 12
              </span>
              <span className="ml-auto text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                Al pagar anual ahorras 2 mensualidades
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {PLANES.map((p) => {
                const precio = anual ? p.anual : p.precio;
                return (
                  <div
                    key={p.id}
                    className="flex flex-col overflow-hidden rounded-xl border"
                    style={p.actual ? { borderColor: "#C8870A", boxShadow: "0 0 0 1px #C8870A" } : { borderColor: "var(--color-border-tertiary)" }}
                  >
                    <div className="border-b p-3.5" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                      <div className="mb-1.5 h-3.5 text-[9px] font-medium" style={{ color: p.popular ? "#1D4ED8" : "#C8870A" }}>
                        {p.popular ? "⭐ MÁS POPULAR" : p.actual ? "✦ TU PLAN ACTUAL" : ""}
                      </div>
                      <div className="font-serif text-sm italic" style={{ color: p.actual ? "#C8870A" : p.popular ? "#1D4ED8" : undefined }}>
                        {p.name}
                      </div>
                      <div className="mb-1.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        {p.desc}
                      </div>
                      <div className="font-serif text-xl italic leading-none">{p.precio === 0 ? "Gratis" : fmt(precio)}</div>
                      {p.precio > 0 && (
                        <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                          {anual ? "/año · 2 meses gratis" : "/mes"}
                        </div>
                      )}
                      {anual && p.precio > 0 && <div className="mt-1 text-[10px] text-[#166534]">Ahorras {fmt(p.precio * 2)}/año</div>}
                    </div>
                    <div className="flex-1 p-3">
                      {p.feats.map((f) => (
                        <div key={f.text} className="flex items-start gap-1.5 py-1 text-[11px]">
                          <span style={{ color: f.ok ? "#22C55E" : "var(--color-border-tertiary)" }}>{f.ok ? "✓" : "✕"}</span>
                          <span style={!f.ok ? { color: "var(--color-text-secondary)" } : undefined}>{f.text}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t p-3" style={{ borderColor: "var(--color-border-tertiary)" }}>
                      <button
                        disabled={p.actual}
                        className="w-full rounded-lg py-1.5 text-[11px] disabled:cursor-default"
                        style={p.actual ? { background: "var(--color-background-tertiary)", color: "var(--color-text-secondary)" } : p.popular ? { background: "#C8870A", color: "#fff" } : { background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-secondary)" }}
                      >
                        {p.actual ? "Plan actual" : p.id === "gratis" ? "Bajar a Gratuito" : p.id === "pro" ? "Subir a Pro →" : `Cambiar a ${p.name}`}
                      </button>
                      <div className="mt-1.5 text-center text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        Comisión: <strong>{p.comision}%</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 rounded-xl p-3.5 text-[11px]" style={{ background: "#F0FDF4", border: "0.5px solid #BBF7D0", color: "#166534" }}>
              <IconShieldCheck size={16} className="flex-shrink-0" />
              Si cambias de plan durante el trial, el cambio aplica desde el primer cobro en julio 2026. No perderás ningún día de prueba gratuita.
            </div>
          </div>
        )}

        {tab === "multisede" && (
          <div className="flex flex-col gap-3.5">
            <Card title="Descuentos para la misma marca">
              <p className="mb-2.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                Si tienes más de un punto de venta bajo la misma marca
              </p>
              <div className="grid grid-cols-4 gap-2">
                {MULTISEDE.map((m) => (
                  <div key={m.n} className="rounded-lg p-2.5 text-center" style={{ background: "var(--color-background-secondary)", border: m.destacado ? "0.5px solid #C8870A" : undefined }}>
                    <div className="mb-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {m.n}
                    </div>
                    <div className="font-medium text-[#166534]" style={{ fontSize: m.destacado ? 14 : 12 }}>
                      {m.off}
                    </div>
                    <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {m.ej}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3.5 rounded-lg p-3" style={{ background: "var(--color-background-secondary)" }}>
                <div className="mb-1.5 text-xs font-medium">¿Tienes otro punto de venta?</div>
                <div className="mb-2.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                  Agrega tu segundo establecimiento y accede automáticamente al descuento del 10%.
                </div>
                <Btn variant="primary">
                  <IconPlus size={12} /> Agregar establecimiento
                </Btn>
              </div>
            </Card>
            <Card title="Cuenta madre — administración centralizada">
              <p className="text-[11px] leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                Con múltiples establecimientos obtienes una <strong>cuenta madre</strong> que te permite:
              </p>
              <ul className="mt-1.5 flex flex-col gap-0.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                <li>· Ver estadísticas consolidadas de todos tus puntos</li>
                <li>· Gestionar promos para todos a la vez o individualmente</li>
                <li>· Comparar rendimiento entre puntos</li>
                <li>· Recibir una sola factura mensual</li>
              </ul>
            </Card>
          </div>
        )}

        {tab === "pagos" && (
          <Card title="Historial de pagos">
            <div className="flex flex-col">
              {PAGOS.map((p) => (
                <div key={p.mes} className="flex items-center justify-between border-b py-2.5 text-xs last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <span>{p.mes}</span>
                  <span style={{ color: "var(--color-text-secondary)" }}>{p.plan}</span>
                  <span className="font-medium">{p.monto}</span>
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-medium" style={p.tone === "trial" ? { background: "#FEF3C7", color: "#92400E" } : { background: "#FFF7ED", color: "#92400E" }}>
                    {p.tone === "trial" ? "Trial gratis" : "Próximo cobro"}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2.5 rounded-lg p-2.5 text-[11px]" style={{ background: "var(--color-background-secondary)", color: "var(--color-text-secondary)" }}>
              Los cobros se realizan automáticamente al método de pago registrado. Recibirás un aviso 5 días antes.
            </div>
          </Card>
        )}

        {tab === "metodos" && (
          <Card
            title="Métodos de pago registrados"
            action={
              <Btn variant="primary">
                <IconPlus size={12} /> Agregar
              </Btn>
            }
          >
            <div className="flex flex-col">
              {METODOS.map((m) => (
                <div key={m.nombre} className="flex items-center gap-2.5 border-b py-2.5 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <div className="flex h-6 w-9 flex-shrink-0 items-center justify-center rounded" style={{ background: "var(--color-background-secondary)" }}>
                    {m.icon}
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-medium">{m.nombre}</div>
                    <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {m.sub}
                    </div>
                  </div>
                  {m.principal ? (
                    <span className="rounded-full px-2 py-0.5 text-[10px]" style={{ background: "#EFF6FF", color: "#1E40AF" }}>
                      Principal
                    </span>
                  ) : (
                    <Btn>Hacer principal</Btn>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-2.5 border-t pt-2.5 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}>
              También aceptamos: Daviplata · TPAGA · Bre-B · Con Cubo Cajero
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
