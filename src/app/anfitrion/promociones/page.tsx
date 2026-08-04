"use client";

import { IconPlus, IconEdit, IconShare, IconTrash, IconPlayerPlay, IconBrandWhatsapp, IconBrandInstagram, IconClock, IconInfoCircle, IconCheck } from "@tabler/icons-react";
import { useState } from "react";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, HorizTabs } from "@/components/anfitrion/ui";

type TabId = "activas" | "nueva" | "historial";

interface PromoActiva {
  id: string;
  emoji: string;
  bg: string;
  nombre: string;
  meta: string;
  status: "Activa" | "Programada" | "En espera";
  stats: { label: string; value: string; color?: string }[];
}

const PROMOS: PromoActiva[] = [
  {
    id: "p1",
    emoji: "🍽️",
    bg: "#FEF3C7",
    nombre: "Almuerzo ejecutivo",
    meta: "Lunes a viernes · 11:30am — 3:00pm · 12 cupos",
    status: "Activa",
    stats: [
      { label: "Precio local", value: "$22.000" },
      { label: "Precio Hungry", value: "$18.000", color: "#C8870A" },
      { label: "Descuento", value: "18%", color: "#166534" },
      { label: "Vendidos hoy", value: "14 / 12 🔥" },
      { label: "Vence en", value: "1h 24min" },
      { label: "Solo Premium", value: "No" },
    ],
  },
  {
    id: "p2",
    emoji: "⏰",
    bg: "#EFF6FF",
    nombre: "Hora valle — tarde",
    meta: "Todos los días · 2:00pm — 4:00pm",
    status: "Programada",
    stats: [
      { label: "Precio local", value: "$22.000" },
      { label: "Precio Hungry", value: "$17.600", color: "#C8870A" },
      { label: "Descuento", value: "20%", color: "#166534" },
      { label: "Inicia en", value: "1h 20min" },
      { label: "Cupos", value: "Sin límite" },
      { label: "Solo Premium", value: "Sí ✦", color: "#C8870A" },
    ],
  },
  {
    id: "p3",
    emoji: "🌱",
    bg: "#F0FDF4",
    nombre: "Promo anti-desperdicio",
    meta: "Se activa a las 7:00pm si quedan platos disponibles",
    status: "En espera",
    stats: [
      { label: "Descuento", value: "50%", color: "#166534" },
      { label: "Menú", value: "Sorpresa 🎲" },
      { label: "Tiempo redención", value: "2 horas" },
      { label: "El sistema pregunta", value: "a las 7pm" },
      { label: "Activación", value: "Manual" },
      { label: "Solo Premium", value: "No" },
    ],
  },
];

const TIPOS_PROMO = [
  { id: "happy", emoji: "🍹", nombre: "Happy hour", desc: "Descuento en horas específicas" },
  { id: "valle", emoji: "⏰", nombre: "Hora valle", desc: "Atrae comensales en horas bajas" },
  { id: "cierre", emoji: "🌱", nombre: "Anti-desperdicio", desc: "Menú sorpresa al final del día" },
  { id: "2x1", emoji: "🎁", nombre: "2x1", desc: "Lleva 2 paga 1 en productos" },
  { id: "onces", emoji: "☕", nombre: "Onces / Merienda", desc: "Combo especial media mañana/tarde" },
  { id: "libre", emoji: "✨", nombre: "Descuento libre", desc: "Define tu propio descuento" },
];

const HISTORIAL = [
  { promo: "Almuerzo ejecutivo", fecha: "Hoy", vendidos: 14, ingresos: "$252.000", conversion: "34%" },
  { promo: "Hora valle", fecha: "Ayer", vendidos: 8, ingresos: "$140.800", conversion: "28%" },
  { promo: "Anti-desperdicio", fecha: "Ayer", vendidos: 5, ingresos: "$55.000", conversion: "71%" },
  { promo: "Almuerzo ejecutivo", fecha: "Hace 2 días", vendidos: 11, ingresos: "$198.000", conversion: "29%" },
  { promo: "Happy hour", fecha: "Hace 3 días", vendidos: 6, ingresos: "$102.000", conversion: "22%" },
];

export default function MisPromocionesPage() {
  const [tab, setTab] = useState<TabId>("activas");
  const [promosOn, setPromosOn] = useState<Record<string, boolean>>({ p1: true, p2: true, p3: false });
  const [tipoSel, setTipoSel] = useState("happy");
  const [precio, setPrecio] = useState("");
  const [phungry, setPhungry] = useState("");
  const [nombre, setNombre] = useState("");

  const descuento = precio && phungry ? Math.round((1 - Number(phungry) / Number(precio)) * 100) : null;
  const tipoActual = TIPOS_PROMO.find((t) => t.id === tipoSel)!;

  function crearPromo() {
    if (!nombre.trim()) return;
    setTab("activas");
    setNombre("");
    setPrecio("");
    setPhungry("");
  }

  return (
    <>
      <TopBar
        title="Mis promociones"
        back
        right={
          <Btn variant="primary" onClick={() => setTab("nueva")}>
            <IconPlus size={14} /> Nueva promo
          </Btn>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <HorizTabs
            tabs={[
              { id: "activas", label: `Activas y programadas (${PROMOS.length})` },
              { id: "nueva", label: "+ Nueva promo" },
              { id: "historial", label: "Historial" },
            ]}
            active={tab}
            onChange={setTab}
          />
          <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
            Plan Estándar · <strong className="text-[#C8870A]">3 de 5</strong> promos simultáneas usadas
          </span>
        </div>

        {tab === "activas" && (
          <div className="flex flex-col gap-3">
            {PROMOS.map((p) => (
              <div
                key={p.id}
                className="overflow-hidden rounded-xl border transition-opacity"
                style={{ borderColor: promosOn[p.id] && p.status === "Activa" ? "#22C55E" : "var(--color-border-tertiary)", opacity: promosOn[p.id] ? 1 : 0.7 }}
              >
                <div className="flex items-center gap-2.5 border-b p-3" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-lg" style={{ background: p.bg }}>
                    {p.emoji}
                  </div>
                  <div className="flex-1">
                    <div className="font-serif text-[13px] italic">{p.nombre}</div>
                    <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {p.meta}
                    </div>
                  </div>
                  <span
                    className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-medium"
                    style={
                      p.status === "Activa"
                        ? { background: "#F0FDF4", color: "#166534" }
                        : p.status === "Programada"
                          ? { background: "#EFF6FF", color: "#1E40AF" }
                          : { background: "#FFF7ED", color: "#92400E" }
                    }
                  >
                    {p.status === "Activa" ? "🟢" : p.status === "Programada" ? "🔵" : "🟡"} {p.status}
                  </span>
                  <button
                    onClick={() => setPromosOn((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                    className="relative h-5 w-9 flex-shrink-0 rounded-full transition-colors"
                    style={{ background: promosOn[p.id] ? "#22C55E" : "#D1D5DB" }}
                  >
                    <span className="absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white transition-all" style={{ left: promosOn[p.id] ? 19 : 3 }} />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2.5 p-3">
                  {p.stats.map((s) => (
                    <div key={s.label} className="flex flex-col gap-0.5">
                      <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        {s.label}
                      </span>
                      <span className="flex items-center gap-1 text-[13px] font-medium" style={{ color: s.color }}>
                        {s.label.includes("en") || s.label.includes("Vence") || s.label.includes("Inicia") ? <IconClock size={11} /> : null}
                        {s.value}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t p-2.5 px-3" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                  <div className="flex gap-1.5">
                    <Btn>
                      <IconEdit size={12} /> Editar
                    </Btn>
                    {p.status === "En espera" ? (
                      <Btn>
                        <IconPlayerPlay size={12} /> Activar ahora
                      </Btn>
                    ) : p.status === "Activa" ? (
                      <Btn>
                        <IconShare size={12} /> Compartir
                      </Btn>
                    ) : (
                      <Btn>
                        <IconTrash size={12} /> Eliminar
                      </Btn>
                    )}
                  </div>
                  {p.status === "Activa" && (
                    <div className="flex gap-1.5">
                      <IconChip icon={<IconBrandWhatsapp size={13} />} label="WA" />
                      <IconChip icon={<IconBrandInstagram size={13} />} label="IG" />
                    </div>
                  )}
                  {p.status === "En espera" && (
                    <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      Hungry te preguntará a las 7pm
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "nueva" && (
          <div className="flex flex-col gap-3.5">
            <Card title="Tipo de promoción">
              <div className="grid grid-cols-3 gap-2">
                {TIPOS_PROMO.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTipoSel(t.id)}
                    className="rounded-lg border p-3 text-center"
                    style={tipoSel === t.id ? { borderColor: "#C8870A", background: "#FFFBEB" } : { borderColor: "var(--color-border-tertiary)" }}
                  >
                    <div className="mb-1.5 text-xl">{t.emoji}</div>
                    <div className="text-[11px] font-medium">{t.nombre}</div>
                    <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {t.desc}
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            <Card title={`Configurar — ${tipoActual.nombre}`}>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <FieldSm label="Nombre de la promoción" value={nombre} onChange={setNombre} placeholder="Ej: Happy hour de la tarde" />
                </div>
                <FieldSm label="Hora de inicio" type="time" defaultValue="16:00" />
                <FieldSm label="Hora de fin" type="time" defaultValue="18:00" />
                <FieldSm label="Precio en tu local" value={precio} onChange={setPrecio} placeholder="22000" type="number" />
                <FieldSm label="Precio en Hungry" value={phungry} onChange={setPhungry} placeholder="18000" type="number" />
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                    Descuento
                  </label>
                  <div className="rounded-lg border px-2.5 py-1.5 text-xs font-medium" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)", color: descuento != null ? (descuento >= 5 && descuento <= 30 ? "#166534" : "#991B1B") : undefined }}>
                    {descuento != null ? `${descuento}% de descuento` : "—"}
                  </div>
                </div>
                <FieldSm label="Cupos (0 = sin límite)" defaultValue="0" type="number" />
                <SelectSm label="Tiempo para redimir" options={["30 minutos", "1 hora", "2 horas", "4 horas (máximo)"]} defaultIndex={2} />
                <SelectSm label="Días de la semana" options={["Todos los días", "Lunes a viernes", "Fines de semana", "Solo hoy"]} />
                <SelectSm label="Plato o producto" options={["Todos los platos", "Bandeja paisa", "Sopa de res", "Menú del día"]} />
              </div>

              <div className="mt-3 flex flex-col overflow-hidden rounded-lg border" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <ToggleRow label="Solo para comensales Premium ✦" desc="Esta promo solo aparece para comensales con plan Premium" defaultOn={false} />
                <ToggleRow label="Activar automáticamente" desc="El sistema la activa a la hora configurada sin que hagas nada" defaultOn={true} />
                <ToggleRow label="Notificar a comensales cercanos" desc="Push notification cuando inicie la promo" defaultOn={true} last />
              </div>

              <div className="mt-3 flex items-center gap-1.5 rounded-lg p-2.5 text-[11px]" style={{ background: "#FFFBEB", color: "#78350F" }}>
                <IconInfoCircle size={14} className="flex-shrink-0" />
                El descuento debe estar entre <strong>5%</strong> y <strong>30%</strong>. Descuentos menores al 10% tienen menor conversión en promos de hora valle.
              </div>

              <div className="mt-3.5 flex justify-end gap-2">
                <Btn onClick={() => setTab("activas")}>Cancelar</Btn>
                <Btn variant="primary" onClick={crearPromo}>
                  <IconCheck size={12} /> Crear promoción
                </Btn>
              </div>
            </Card>
          </div>
        )}

        {tab === "historial" && (
          <Card title="Historial de promociones">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b text-left" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  {["Promo", "Fecha", "Vendidos", "Ingresos", "Conversión"].map((h) => (
                    <th key={h} className="pb-2 text-[10px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HISTORIAL.map((h, i) => (
                  <tr key={i} className="border-b last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <td className="py-2 font-serif italic">{h.promo}</td>
                    <td className="py-2" style={{ color: "var(--color-text-secondary)" }}>
                      {h.fecha}
                    </td>
                    <td className="py-2 font-medium">{h.vendidos}</td>
                    <td className="py-2 font-medium text-[#C8870A]">{h.ingresos}</td>
                    <td className="py-2 text-[#166534]">{h.conversion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </>
  );
}

function IconChip({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="flex items-center gap-1 rounded-md border px-2 py-1 text-[10px]" style={{ borderColor: "var(--color-border-tertiary)" }}>
      {icon} {label}
    </span>
  );
}

function FieldSm({ label, value, onChange, placeholder, type, defaultValue }: { label: string; value?: string; onChange?: (v: string) => void; placeholder?: string; type?: string; defaultValue?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </label>
      <input
        type={type ?? "text"}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        placeholder={placeholder}
        className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
        style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
      />
    </div>
  );
}

function SelectSm({ label, options, defaultIndex }: { label: string; options: string[]; defaultIndex?: number }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </label>
      <select defaultValue={defaultIndex != null ? options[defaultIndex] : undefined} className="w-full rounded-lg border px-2.5 py-1.5 text-xs" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function ToggleRow({ label, desc, defaultOn, last }: { label: string; desc: string; defaultOn: boolean; last?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className={`flex items-center justify-between p-2.5 ${last ? "" : "border-b"}`} style={{ borderColor: "var(--color-border-tertiary)" }}>
      <div>
        <div className="text-xs font-medium">{label}</div>
        <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
          {desc}
        </div>
      </div>
      <button onClick={() => setOn((o) => !o)} className="relative h-[18px] w-8 flex-shrink-0 rounded-full transition-colors" style={{ background: on ? "#22C55E" : "#D1D5DB" }}>
        <span className="absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all" style={{ left: on ? 17 : 3 }} />
      </button>
    </div>
  );
}
