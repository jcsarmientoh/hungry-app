"use client";

import { IconDownload } from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, HorizTabs } from "@/components/anfitrion/ui";

type TabId = "general" | "promos" | "busquedas" | "analytics";

const VISTAS_SEMANA = [
  { d: "L", h: 45 },
  { d: "M", h: 58 },
  { d: "X", h: 52 },
  { d: "J", h: 75 },
  { d: "V", h: 88 },
  { d: "S", h: 100 },
  { d: "D·", h: 30, proyectado: true },
];

const COMO_TE_ENCONTRARON = [
  { label: "Búsqueda directa", pct: 48 },
  { label: "Feed cercano", pct: 31 },
  { label: "Promo activa", pct: 14 },
  { label: "Link compartido", pct: 7 },
];

const HORAS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
const INTENSIDAD = [5, 8, 18, 32, 45, 82, 100, 95, 55, 40, 38, 48, 72, 68, 45, 25, 12, 6];
function heatColor(v: number) {
  return v >= 80 ? "#5D2E0C" : v >= 60 ? "#C8870A" : v >= 40 ? "#D4A017" : v >= 20 ? "#FDE68A" : "#FEF9EC";
}

const PROMO_PERF = [
  { emoji: "🍽️", nombre: "Almuerzo ejecutivo", vistas: 342, clics: 187, vendidos: 78, conversion: "42%", color: "#166534" },
  { emoji: "⏰", nombre: "Hora valle", vistas: 218, clics: 94, vendidos: 31, conversion: "33%", color: "#C8870A" },
  { emoji: "🌱", nombre: "Anti-desperdicio", vistas: 89, clics: 76, vendidos: 54, conversion: "71%", color: "#166534" },
];

const BUSQUEDAS_SI = [
  { texto: "almuerzo corriente chapinero", veces: 187 },
  { texto: "comida casera cerca", veces: 142 },
  { texto: "almuerzo ejecutivo", veces: 98 },
  { texto: "comida criolla bogotá", veces: 87 },
  { texto: "algo barato para almorzar", veces: 74 },
  { texto: "bandeja paisa chapinero", veces: 61 },
  { texto: "abierto ahora cerca", veces: 48 },
];

const BUSQUEDAS_NO = [
  { texto: "vegetariano chapinero", veces: 94 },
  { texto: "desayunos cerca", veces: 78 },
  { texto: "menú sin gluten", veces: 45 },
  { texto: "happy hour comida", veces: 38 },
];

export default function MiVisibilidadPage() {
  const [tab, setTab] = useState<TabId>("general");

  return (
    <>
      <TopBar
        title="Mi visibilidad"
        back
        right={
          <>
            <select className="rounded-lg border px-2.5 py-1.5 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
              <option>Esta semana</option>
              <option>Este mes</option>
              <option>Últimos 30 días</option>
            </select>
            <Btn>
              <IconDownload size={13} /> Exportar
            </Btn>
          </>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
        <HorizTabs
          tabs={[
            { id: "general", label: "General" },
            { id: "promos", label: "Mis promos" },
            { id: "busquedas", label: "Búsquedas" },
            { id: "analytics", label: "Analytics Pro 🔒" },
          ]}
          active={tab}
          onChange={setTab}
        />

        {tab === "general" && (
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-4 gap-2.5">
              <KpiCard label="Vistas al perfil" val="1.284" delta="↑ +23% vs semana anterior" />
              <KpiCard label="Clics en promos" val="467" delta="↑ +18% vs semana anterior" />
              <KpiCard label="Conversión" val="34%" delta="↑ +4% vs semana anterior" />
              <KpiCard label="Posición en búsqueda" val="#2" delta="En Chapinero · cocina criolla" neutral />
            </div>

            <div className="grid gap-3.5" style={{ gridTemplateColumns: "1.4fr 1fr" }}>
              <Card title="Vistas por día esta semana">
                <div className="flex h-20 items-end gap-1.5">
                  {VISTAS_SEMANA.map((v) => (
                    <div key={v.d} className="flex flex-1 flex-col items-center gap-1">
                      <div
                        className="w-full rounded-t"
                        style={{ height: `${v.h}%`, background: v.h >= 100 ? "#C8870A" : "#D4A017", opacity: v.proyectado ? 0.4 : v.h >= 88 ? 1 : 0.6, border: v.proyectado ? "1px dashed #C8870A" : undefined, minHeight: 3 }}
                      />
                      <span className="text-[9px]" style={{ color: "var(--color-text-secondary)" }}>
                        {v.d}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between border-t pt-2 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <span style={{ color: "var(--color-text-secondary)" }}>Total semana</span>
                  <span className="font-medium">1.284 vistas</span>
                </div>
              </Card>

              <Card title="Cómo te encontraron">
                <div className="flex flex-col gap-2">
                  {COMO_TE_ENCONTRARON.map((c) => (
                    <div key={c.label} className="flex items-center gap-2">
                      <span className="w-[100px] flex-shrink-0 truncate text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                        {c.label}
                      </span>
                      <div className="h-[7px] flex-1 overflow-hidden rounded-full" style={{ background: "var(--color-background-secondary)" }}>
                        <div className="h-full rounded-full bg-[#C8870A]" style={{ width: `${c.pct}%` }} />
                      </div>
                      <span className="w-[35px] flex-shrink-0 text-right text-[11px] font-medium">{c.pct}%</span>
                    </div>
                  ))}
                </div>
                <Sugerencia>
                  <strong>💡 Tip:</strong> Compartir tu promo en WhatsApp aumenta las visitas por link compartido hasta un 40%.
                </Sugerencia>
              </Card>
            </div>

            <Card title="🌡️ Horas de mayor visita a tu perfil">
              <div className="grid grid-cols-12 gap-1">
                {HORAS.map((h, i) => (
                  <div key={h} className="h-[26px] rounded" style={{ background: heatColor(INTENSIDAD[i]) }} title={`${h}:00 · ${INTENSIDAD[i]}% actividad`} />
                ))}
              </div>
              <div className="mt-1.5 flex justify-between text-[9px]" style={{ color: "var(--color-text-secondary)" }}>
                <span>6am</span>
                <span>9am</span>
                <span>12pm</span>
                <span>3pm</span>
                <span>6pm</span>
                <span>9pm</span>
              </div>
              <Sugerencia>
                <strong>💡 Tip:</strong> Tu hora pico es <strong>12pm — 1pm</strong>. Activa tus promos 30 minutos antes para capturar más comensales.
              </Sugerencia>
            </Card>

            <Card title="💡 Cómo mejorar tu visibilidad">
              <div className="flex flex-col gap-2">
                <Sugerencia inline>
                  Tu perfil está al <strong>72%</strong>. Agrega 5 fotos más de platos para llegar al 100% y <strong>subir al puesto #1</strong> en búsquedas de cocina criolla.
                </Sugerencia>
                <Sugerencia inline>
                  Los anfitriones con <strong>promo de hora valle activa</strong> tienen 2.3x más vistas que los que no la tienen. Considera activar la tuya.
                </Sugerencia>
                <Sugerencia inline>
                  Tu tasa de conversión del <strong>34%</strong> está por encima del promedio de Chapinero (28%). ¡Muy bien!
                </Sugerencia>
                <Sugerencia inline>
                  Llevas <strong>3 días sin publicar un aviso del día</strong>. Los avisos generan un 18% más de clics ese día.
                </Sugerencia>
              </div>
            </Card>
          </div>
        )}

        {tab === "promos" && (
          <Card title="Rendimiento de cada promo esta semana">
            <div className="flex flex-col gap-2">
              {PROMO_PERF.map((p) => (
                <div key={p.nombre} className="rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
                  <div className="mb-1.5 font-serif text-xs italic">
                    {p.emoji} {p.nombre}
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    <Pps label="Vistas" val={String(p.vistas)} />
                    <Pps label="Clics" val={String(p.clics)} />
                    <Pps label="Vendidos" val={String(p.vendidos)} />
                    <Pps label="Conversión" val={p.conversion} color={p.color} />
                  </div>
                </div>
              ))}
            </div>
            <Sugerencia>
              <strong>💡 Insight:</strong> Tu promo anti-desperdicio tiene la mayor conversión (71%). Considera activarla más días.
            </Sugerencia>
          </Card>
        )}

        {tab === "busquedas" && (
          <div className="grid gap-3.5" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <Card title="Búsquedas que te encontraron">
              <div className="flex flex-col">
                {BUSQUEDAS_SI.map((b) => (
                  <div key={b.texto} className="flex items-center justify-between border-b py-1.5 text-[11px] last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <span>{b.texto}</span>
                    <span className="rounded-full px-1.5 py-0.5 text-[10px]" style={{ background: "var(--color-background-secondary)" }}>
                      {b.veces} veces
                    </span>
                  </div>
                ))}
              </div>
            </Card>
            <Card title="Búsquedas que NO te encontraron">
              <p className="mb-2 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                Búsquedas donde aparecieron competidores pero tú no
              </p>
              <div className="flex flex-col">
                {BUSQUEDAS_NO.map((b) => (
                  <div key={b.texto} className="flex items-center justify-between border-b py-1.5 text-[11px] last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <span>{b.texto}</span>
                    <span className="rounded-full px-1.5 py-0.5 text-[10px]" style={{ background: "#FEF2F2", color: "#991B1B" }}>
                      sin ti · {b.veces}
                    </span>
                  </div>
                ))}
              </div>
              <Sugerencia>
                <strong>💡 Oportunidad:</strong> Agrega &quot;desayunos&quot; a tu menú y aparecerás en 78 búsquedas más por semana.
              </Sugerencia>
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
              Con el plan Pro accedes a datos avanzados: cómo navegan los comensales en tu perfil, qué fotos ven más, dónde abandonan antes de pagar, y comparativo con otros anfitriones de tu zona.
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

function KpiCard({ label, val, delta, neutral }: { label: string; val: string; delta: string; neutral?: boolean }) {
  return (
    <div className="rounded-lg border bg-white p-3" style={{ borderColor: "var(--color-border-tertiary)" }}>
      <div className="mb-1 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </div>
      <div className="font-serif text-xl italic">{val}</div>
      <div className="mt-0.5 text-[10px]" style={{ color: neutral ? "var(--color-text-secondary)" : "#166534" }}>
        {delta}
      </div>
    </div>
  );
}

function Pps({ label, val, color }: { label: string; val: string; color?: string }) {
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

function Sugerencia({ children, inline }: { children: React.ReactNode; inline?: boolean }) {
  return (
    <div className={`rounded-r-lg border-l-[3px] border-[#C8870A] p-2.5 text-[11px] leading-relaxed ${inline ? "" : "mt-2.5"}`} style={{ background: "var(--color-background-secondary)" }}>
      {children}
    </div>
  );
}
