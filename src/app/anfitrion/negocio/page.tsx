"use client";

import { IconEye, IconDeviceFloppy, IconPlus, IconCamera, IconSparkles, IconCopy, IconDownload, IconInfoCircle } from "@tabler/icons-react";
import { useState } from "react";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, HorizTabs, Toggle } from "@/components/anfitrion/ui";

const TIPOS = [
  { id: "casa", label: "Cocina en casa" },
  { id: "restaurante", label: "Restaurante" },
  { id: "cafeteria", label: "Cafetería" },
  { id: "panaderia", label: "Panadería" },
  { id: "foodtruck", label: "Food truck" },
  { id: "carrito", label: "Carrito / Puesto" },
];

const COCINAS = ["Criolla", "Casera", "Italiana", "Japonesa", "Árabe", "Vegetariana", "Vegana", "Mediterránea", "Rápida", "Panadería", "Mariscos", "Oriental", "Mexicana", "Postres"];
const IDIOMAS = ["Español", "English", "Português", "Français", "Italiano", "Deutsch"];

const SERVICIOS_INICIALES = [
  { key: "sitio", label: "Atención en el sitio", desc: "Los comensales comen en tu establecimiento", on: true },
  { key: "llevar", label: "Para llevar", desc: "El comensal recoge y se va", on: true },
  { key: "domicilio", label: "Servicio a domicilio", desc: "Entregas a dirección del comensal", on: false },
  { key: "wifi", label: "WiFi disponible", desc: "Conexión gratuita para comensales", on: true },
  { key: "parqueadero", label: "Parqueadero propio", desc: "Estacionamiento disponible", on: false },
  { key: "valet", label: "Valet parking", desc: "Servicio de parqueo asistido", on: false },
  { key: "cerrada", label: "A puerta cerrada", desc: "Solo con reserva o invitación", on: false },
  { key: "planos", label: "Planos con parqueaderos cercanos", desc: "Muestra parqueaderos cerca en el mapa", on: true },
];

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

type TabId = "info" | "fotos" | "horarios" | "servicios" | "subdominio";

export default function MiNegocioPage() {
  const [tab, setTab] = useState<TabId>("info");
  const [tipo, setTipo] = useState("casa");
  const [cocinas, setCocinas] = useState(new Set(["Criolla", "Casera"]));
  const [idiomas, setIdiomas] = useState(new Set(["Español"]));
  const [servicios, setServicios] = useState(SERVICIOS_INICIALES);
  const [rango, setRango] = useState<"1" | "2" | "3">("1");
  const [subdominio, setSubdominio] = useState("donnarosa");
  const [horarios, setHorarios] = useState(DIAS.map((d) => ({ dia: d, activo: d !== "Domingo" })));

  function toggleSet(set: Set<string>, setter: (s: Set<string>) => void, val: string) {
    const next = new Set(set);
    if (next.has(val)) next.delete(val);
    else next.add(val);
    setter(next);
  }

  return (
    <>
      <TopBar
        title="Mi negocio"
        back
        right={
          <>
            <Btn>
              <IconEye size={14} /> Ver perfil público
            </Btn>
            <Btn variant="primary">
              <IconDeviceFloppy size={14} /> Guardar cambios
            </Btn>
          </>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
        <div className="flex items-center gap-3.5 rounded-xl border bg-white p-3.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
          <span className="whitespace-nowrap text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
            Perfil completado
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ background: "var(--color-background-secondary)" }}>
            <div className="h-full rounded-full bg-[#C8870A]" style={{ width: "72%" }} />
          </div>
          <span className="text-xs font-medium text-[#C8870A]">72%</span>
          <span className="whitespace-nowrap text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
            Agrega más fotos para llegar al 100%
          </span>
        </div>

        <HorizTabs
          tabs={[
            { id: "info", label: "Información general" },
            { id: "fotos", label: "Fotos" },
            { id: "horarios", label: "Horarios" },
            { id: "servicios", label: "Servicios" },
            { id: "subdominio", label: "Mi URL" },
          ]}
          active={tab}
          onChange={setTab}
        />

        {tab === "info" && (
          <div className="flex flex-col gap-3.5">
            <Card title="Tipo de establecimiento">
              <div className="grid grid-cols-3 gap-2">
                {TIPOS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTipo(t.id)}
                    className="rounded-lg border p-2.5 text-center transition-colors"
                    style={tipo === t.id ? { borderColor: "#C8870A", background: "#FFFBEB" } : { borderColor: "var(--color-border-tertiary)" }}
                  >
                    <div className="text-xs font-medium" style={{ color: tipo === t.id ? "#C8870A" : undefined }}>
                      {t.label}
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            <Card title="Datos del negocio">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Nombre del establecimiento" defaultValue="La Cocina de Doña Rosa" />
                <Field label="Capacidad (personas)" type="number" defaultValue="20" />
                <Field label="Descripción del negocio" full textarea defaultValue="Cocina casera con sazón bogotana de toda la vida. Almuerzos ejecutivos, sopas y platos típicos preparados con amor en el corazón de Chapinero." />
                <Field label="Dirección o punto de referencia" defaultValue="Calle 67 #8-45, Chapinero" />
                <Field label="WhatsApp / Teléfono" defaultValue="+57 310 555 0101" />
              </div>
            </Card>

            <Card title="Tipo de cocina">
              <div className="flex flex-wrap gap-1.5">
                {COCINAS.map((c) => (
                  <button
                    key={c}
                    onClick={() => toggleSet(cocinas, setCocinas, c)}
                    className="rounded-full border px-2.5 py-1 text-[11px]"
                    style={cocinas.has(c) ? { background: "#FEF3C7", borderColor: "#C8870A", color: "#92400E" } : { borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)", color: "var(--color-text-secondary)" }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </Card>

            <Card title="Idiomas que se hablan">
              <div className="flex flex-wrap gap-2">
                {IDIOMAS.map((i) => (
                  <button
                    key={i}
                    onClick={() => toggleSet(idiomas, setIdiomas, i)}
                    className="rounded-full border px-3 py-1 text-[11px]"
                    style={idiomas.has(i) ? { background: "#FEF3C7", borderColor: "#F59E0B", color: "#92400E" } : { borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)", color: "var(--color-text-secondary)" }}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </Card>

            <Card title="Así apareces en el feed del comensal">
              <div className="flex items-center gap-3 rounded-lg p-3" style={{ background: "var(--color-background-secondary)" }}>
                <span className="text-3xl">🍲</span>
                <div>
                  <div className="font-serif text-sm italic">La Cocina de Doña Rosa</div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <PreviewTag>Cocina en casa</PreviewTag>
                    <PreviewTag>Criolla</PreviewTag>
                    <PreviewTag>Casera</PreviewTag>
                    <PreviewTag tone="verde">🟢 Abierto</PreviewTag>
                    <PreviewTag tone="ambar">🔥 Promo activa</PreviewTag>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {tab === "fotos" && (
          <div className="flex flex-col gap-3.5">
            <Card title="Fotos del local (máx. 15 — Plan Estándar)">
              <div className="grid grid-cols-4 gap-2">
                <FotoSlot emoji="🏠" badge="Principal" />
                <FotoSlot emoji="🪴" />
                <FotoSlot emoji="🍽️" />
                <FotoSlotAdd label="Agregar" />
                <FotoSlotAdd label="Agregar" />
                <FotoSlotAdd label="Agregar" />
              </div>
            </Card>
            <Card
              title="Fotos de platos (máx. 15)"
              action={
                <Btn variant="primary">
                  <IconSparkles size={12} /> Generar con IA ↗
                </Btn>
              }
            >
              <div className="grid grid-cols-4 gap-2">
                <FotoSlot emoji="🍲" badge="IA" />
                <FotoSlot emoji="🍜" badge="IA" />
                <FotoSlot emoji="🥗" badge="Real" />
                <FotoSlot emoji="☕" badge="IA" />
                <FotoSlotAdd label="Subir foto" icon={<IconCamera size={20} />} />
                <FotoSlotAdd label="Generar con IA" icon={<IconSparkles size={20} />} highlight />
              </div>
              <div className="mt-2.5 flex items-center gap-1.5 rounded-lg p-2.5 text-[11px]" style={{ background: "#FFFBEB", color: "#78350F" }}>
                <IconInfoCircle size={14} className="flex-shrink-0" />
                Las fotos generadas con IA muestran el badge &quot;Imagen ilustrativa&quot; al comensal.
              </div>
            </Card>
          </div>
        )}

        {tab === "horarios" && (
          <Card title="Horarios de atención">
            <div className="flex flex-col gap-2.5">
              <div className="grid grid-cols-[100px_1fr_1fr_60px] items-center gap-2 text-[10px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                <span>Día</span>
                <span>Apertura</span>
                <span>Cierre</span>
                <span>Activo</span>
              </div>
              {horarios.map((h, i) => (
                <div key={h.dia} className="grid grid-cols-[100px_1fr_1fr_60px] items-center gap-2 text-xs">
                  <span className="font-medium">{h.dia}</span>
                  <input type="time" defaultValue={h.dia === "Sábado" || h.dia === "Domingo" ? "08:00" : "07:00"} disabled={!h.activo} className="rounded-md border px-2 py-1.5 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)", opacity: h.activo ? 1 : 0.4 }} />
                  <input type="time" defaultValue={h.dia === "Sábado" ? "14:00" : h.dia === "Domingo" ? "13:00" : "15:00"} disabled={!h.activo} className="rounded-md border px-2 py-1.5 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)", opacity: h.activo ? 1 : 0.4 }} />
                  <Toggle on={h.activo} onChange={(next) => setHorarios((prev) => prev.map((x, xi) => (xi === i ? { ...x, activo: next } : x)))} size="sm" />
                </div>
              ))}
            </div>
          </Card>
        )}

        {tab === "servicios" && (
          <div className="flex flex-col gap-3.5">
            <Card title="Servicios disponibles">
              <div className="flex flex-col">
                {servicios.map((s, i) => (
                  <div key={s.key} className="flex items-center justify-between border-b py-2 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <div>
                      <div className="text-xs font-medium">{s.label}</div>
                      <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        {s.desc}
                      </div>
                    </div>
                    <Toggle on={s.on} onChange={(next) => setServicios((prev) => prev.map((x, xi) => (xi === i ? { ...x, on: next } : x)))} />
                  </div>
                ))}
              </div>
            </Card>
            <Card title="Rango de precios">
              <div className="flex gap-2">
                {(
                  [
                    { id: "1" as const, sym: "$", label: "Menos de $15.000" },
                    { id: "2" as const, sym: "$$", label: "$15.000 - $30.000" },
                    { id: "3" as const, sym: "$$$", label: "Más de $30.000" },
                  ]
                ).map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setRango(r.id)}
                    className="flex-1 rounded-lg border-2 p-2.5 text-center"
                    style={rango === r.id ? { borderColor: "#C8870A", background: "#FFFBEB" } : { borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
                  >
                    <div className="text-base font-medium" style={{ color: rango === r.id ? "#92400E" : undefined }}>
                      {r.sym}
                    </div>
                    <div className="mt-0.5 text-[10px]" style={{ color: rango === r.id ? "#92400E" : "var(--color-text-secondary)" }}>
                      {r.label}
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          </div>
        )}

        {tab === "subdominio" && (
          <div className="flex flex-col gap-3.5">
            <Card title="Mi URL en Hungry">
              <p className="mb-2.5 text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Esta es tu dirección exclusiva. La puedes compartir con tus clientes y en redes sociales.
              </p>
              <div className="flex overflow-hidden rounded-lg border" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                <span className="whitespace-nowrap border-r px-2.5 py-2 text-xs" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-tertiary)", color: "var(--color-text-secondary)" }}>
                  hungry.co/
                </span>
                <input
                  value={subdominio}
                  onChange={(e) => setSubdominio(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  maxLength={30}
                  className="flex-1 bg-transparent px-2.5 py-2 text-xs outline-none"
                />
              </div>
              <p className="mt-1.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                Solo letras, números y guiones. Sin espacios. Puedes cambiarlo una sola vez.
              </p>
              <div className="mt-3 flex items-center justify-between rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
                <span className="font-mono text-xs text-[#C8870A]">hungry.co/{subdominio}</span>
                <Btn>
                  <IconCopy size={12} /> Copiar
                </Btn>
              </div>
            </Card>
            <Card title="Tu código QR">
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-lg border text-3xl" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                  ⬛
                </div>
                <div className="flex-1">
                  <div className="mb-1 text-xs font-medium">Código QR del perfil</div>
                  <div className="mb-2 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                    Ponlo en tu local para que los comensales te encuentren y vean tus promos.
                  </div>
                  <Btn variant="primary">
                    <IconDownload size={12} /> Descargar QR
                  </Btn>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </>
  );
}

function Field({ label, defaultValue, type, full, textarea }: { label: string; defaultValue: string; type?: string; full?: boolean; textarea?: boolean }) {
  return (
    <div className={`flex flex-col gap-1 ${full ? "col-span-2" : ""}`}>
      <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </label>
      {textarea ? (
        <textarea defaultValue={defaultValue} className="min-h-[70px] w-full rounded-lg border px-2.5 py-2 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} />
      ) : (
        <input type={type ?? "text"} defaultValue={defaultValue} className="w-full rounded-lg border px-2.5 py-2 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} />
      )}
    </div>
  );
}

function PreviewTag({ children, tone }: { children: React.ReactNode; tone?: "verde" | "ambar" }) {
  const style =
    tone === "verde"
      ? { background: "#F0FDF4", borderColor: "#BBF7D0", color: "#166534" }
      : tone === "ambar"
        ? { background: "#FEF3C7", borderColor: "#FCD34D", color: "#92400E" }
        : { background: "var(--color-background-primary)", borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" };
  return (
    <span className="rounded-full border px-2 py-0.5 text-[10px]" style={style}>
      {children}
    </span>
  );
}

function FotoSlot({ emoji, badge }: { emoji: string; badge?: string }) {
  return (
    <div className="relative flex aspect-square items-center justify-center rounded-lg text-3xl" style={{ background: "var(--color-background-secondary)" }}>
      {emoji}
      {badge && (
        <span className="absolute right-1 top-1 rounded px-1 py-0.5 text-[9px] text-white" style={{ background: "rgba(0,0,0,.55)" }}>
          {badge}
        </span>
      )}
    </div>
  );
}

function FotoSlotAdd({ label, icon, highlight }: { label: string; icon?: React.ReactNode; highlight?: boolean }) {
  return (
    <button
      className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border text-[11px]"
      style={highlight ? { borderColor: "#C8870A", color: "#C8870A" } : { borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)", background: "var(--color-background-secondary)" }}
    >
      {icon ?? <IconPlus size={20} />}
      <span>{label}</span>
    </button>
  );
}
