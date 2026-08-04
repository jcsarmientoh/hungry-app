"use client";

import { IconSparkles, IconPlus, IconEdit, IconTrash, IconCamera, IconCheck } from "@tabler/icons-react";
import { useState } from "react";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, HorizTabs } from "@/components/anfitrion/ui";

interface Plato {
  emoji: string;
  nombre: string;
  desc: string;
  precio: number;
  phungry: number;
  tags: string[];
  foto: "IA" | "Real";
  on: boolean;
}

const PLATOS_INICIALES: Plato[] = [
  { emoji: "🍲", nombre: "Bandeja paisa completa", desc: "Frijoles, arroz, chicharrón, chorizo, huevo, aguacate y arepa.", precio: 22000, phungry: 18000, tags: ["Plato del día", "Criolla"], foto: "IA", on: true },
  { emoji: "🍜", nombre: "Sopa de res casera", desc: "Caldo de res con papa, yuca, plátano y cilantro fresco.", precio: 12000, phungry: 10000, tags: ["Casera"], foto: "IA", on: true },
  { emoji: "🥗", nombre: "Ensalada del día", desc: "Lechuga, tomate, zanahoria, aguacate y vinagreta de limón.", precio: 8000, phungry: 7000, tags: ["Vegetariana"], foto: "Real", on: true },
  { emoji: "☕", nombre: "Jugo natural + café", desc: "Jugo de fruta de la temporada y café tinto bogotano.", precio: 5000, phungry: 4500, tags: ["Bebida"], foto: "IA", on: false },
  { emoji: "🍗", nombre: "Pollo asado con papa", desc: "Pollo marinado con hierbas, asado al horno con papas criollas.", precio: 18000, phungry: 15000, tags: ["Especial del chef"], foto: "IA", on: true },
  { emoji: "🫕", nombre: "Cazuela de mariscos", desc: "Camarones, mejillones y calamar en crema de coco y ají.", precio: 28000, phungry: 24000, tags: ["Especial"], foto: "Real", on: true },
  { emoji: "🥘", nombre: "Sancocho trifásico", desc: "Caldo con pollo, cerdo y res, con yuca, papa y plátano.", precio: 15000, phungry: 13000, tags: ["Criolla", "Casera"], foto: "IA", on: true },
  { emoji: "🍮", nombre: "Postre del día", desc: "Varía según el día — natilla, arroz con leche o flan casero.", precio: 4000, phungry: 3500, tags: ["Postre"], foto: "IA", on: false },
];

const CATEGORIAS = [
  { emoji: "🍲", nombre: "Platos fuertes", count: 3 },
  { emoji: "🍜", nombre: "Sopas y caldos", count: 2 },
  { emoji: "🥗", nombre: "Ensaladas y acompañamientos", count: 2 },
  { emoji: "☕", nombre: "Bebidas", count: 1 },
];

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}
function pct(p: Plato) {
  return Math.round((1 - p.phungry / p.precio) * 100);
}

type TabId = "platos" | "categorias" | "nuevo";
type Filtro = "todos" | "disponible" | "inactivo";

export default function MiMenuPage() {
  const [tab, setTab] = useState<TabId>("platos");
  const [platos, setPlatos] = useState(PLATOS_INICIALES);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [npNombre, setNpNombre] = useState("");
  const [npPrecio, setNpPrecio] = useState("");
  const [npHungry, setNpHungry] = useState("");
  const [npDesc, setNpDesc] = useState("");
  const [iaInput, setIaInput] = useState("");
  const [iaResult, setIaResult] = useState("");

  const filtrados = platos.filter((p) => filtro === "todos" || (filtro === "disponible" && p.on) || (filtro === "inactivo" && !p.on));

  function togglePlato(i: number) {
    setPlatos((prev) => prev.map((p, pi) => (pi === i ? { ...p, on: !p.on } : p)));
  }

  const descuento = npPrecio && npHungry ? Math.round((1 - Number(npHungry) / Number(npPrecio)) * 100) : null;

  function generarIA() {
    if (!iaInput.trim()) return;
    const desc = "Bandeja paisa servida con generosidad bogotana: frijoles cargamanto, arroz blanco suelto, chicharrón crocante, chorizo santarrosano, huevo frito, aguacate fresco y arepa de maíz.";
    setIaResult(desc);
    setNpDesc(desc);
    setNpNombre(
      iaInput
        .split(" ")
        .slice(0, 3)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
    );
  }

  function guardarPlato() {
    if (!npNombre.trim()) return;
    setPlatos((prev) => [
      { emoji: "🍽️", nombre: npNombre, desc: npDesc || "Plato especial de la casa.", precio: Number(npPrecio) || 20000, phungry: Number(npHungry) || 18000, tags: ["Nuevo"], foto: "IA", on: true },
      ...prev,
    ]);
    setNpNombre("");
    setNpPrecio("");
    setNpHungry("");
    setNpDesc("");
    setIaInput("");
    setIaResult("");
    setTab("platos");
  }

  return (
    <>
      <TopBar
        title="Mi menú"
        back
        right={
          <>
            <Btn variant="ai" onClick={() => setTab("nuevo")}>
              <IconSparkles size={14} /> Generar plato con IA
            </Btn>
            <Btn variant="primary" onClick={() => setTab("nuevo")}>
              <IconPlus size={14} /> Nuevo plato
            </Btn>
          </>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <HorizTabs
            tabs={[
              { id: "platos", label: `Mis platos (${platos.length})` },
              { id: "categorias", label: "Categorías" },
              { id: "nuevo", label: "+ Nuevo plato" },
            ]}
            active={tab}
            onChange={setTab}
          />
          {tab === "platos" && (
            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value as Filtro)}
              className="rounded-md border px-2 py-1 text-[11px]"
              style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
            >
              <option value="todos">Todos</option>
              <option value="disponible">Disponibles hoy</option>
              <option value="inactivo">Inactivos</option>
            </select>
          )}
        </div>

        {tab === "platos" && (
          <div className="grid grid-cols-2 gap-2.5">
            {filtrados.map((p) => {
              const i = platos.indexOf(p);
              return (
                <div key={p.nombre} className="flex flex-col overflow-hidden rounded-lg border transition-opacity" style={{ borderColor: "var(--color-border-tertiary)", opacity: p.on ? 1 : 0.5 }}>
                  <div className="relative flex h-[90px] items-center justify-center text-4xl" style={{ background: "var(--color-background-secondary)" }}>
                    {p.emoji}
                    <span className="absolute right-1.5 top-1.5 rounded px-1.5 py-0.5 text-[9px] text-white" style={{ background: "rgba(0,0,0,.55)" }}>
                      {p.foto === "IA" ? "📸 IA" : "📷 Real"}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-2.5">
                    <div className="font-serif text-xs italic">{p.nombre}</div>
                    <div className="text-[10px] leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                      {p.desc}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="text-[11px] line-through" style={{ color: "var(--color-text-secondary)" }}>
                        {fmt(p.precio)}
                      </span>
                      <span className="text-[13px] font-medium text-[#C8870A]">{fmt(p.phungry)}</span>
                      <span className="rounded-full bg-[#F0FDF4] px-1.5 py-0.5 text-[10px] text-[#166534]">-{pct(p)}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t p-2 px-3" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                    <div className="flex flex-wrap gap-1">
                      {p.tags.map((t) => (
                        <span key={t} className="rounded-full border bg-white px-1.5 py-0.5 text-[9px]" style={{ borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}>
                          {t}
                        </span>
                      ))}
                    </div>
                    <button onClick={() => togglePlato(i)} className="relative h-4 w-7 flex-shrink-0 rounded-full" style={{ background: p.on ? "#22C55E" : "#D1D5DB" }}>
                      <span className="absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white transition-all" style={{ left: p.on ? 15 : 3 }} />
                    </button>
                  </div>
                </div>
              );
            })}
            <button
              onClick={() => setTab("nuevo")}
              className="flex flex-col items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-dashed p-5"
              style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
            >
              <IconPlus size={22} color="var(--color-text-secondary)" />
              <span className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Agregar nuevo plato
              </span>
            </button>
          </div>
        )}

        {tab === "categorias" && (
          <Card
            title="Categorías del menú"
            action={
              <Btn variant="primary">
                <IconPlus size={12} /> Nueva categoría
              </Btn>
            }
          >
            <div className="flex flex-col gap-1.5">
              {CATEGORIAS.map((c) => (
                <div key={c.nombre} className="flex items-center justify-between rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{c.emoji}</span>
                    <div>
                      <div className="text-xs font-medium">{c.nombre}</div>
                      <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        {c.count} platos
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <IconBtn icon={<IconEdit size={13} />} />
                    <IconBtn icon={<IconTrash size={13} />} color="#991B1B" />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {tab === "nuevo" && (
          <Card title="Nuevo plato">
            <div className="mb-3.5 flex flex-col gap-2.5 rounded-lg border p-3.5" style={{ borderColor: "#FCD34D", background: "#FFFBEB" }}>
              <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "#78350F" }}>
                <IconSparkles size={14} /> Generar descripción y foto con IA
              </div>
              <div className="flex gap-2">
                <input
                  value={iaInput}
                  onChange={(e) => setIaInput(e.target.value)}
                  placeholder="Ej: Bandeja paisa con frijoles, arroz, chicharrón y aguacate..."
                  className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                  style={{ borderColor: "#FCD34D", color: "#78350F" }}
                />
                <Btn variant="primary" onClick={generarIA}>
                  <IconSparkles size={12} /> Generar
                </Btn>
              </div>
              {iaResult && <div className="rounded-lg border bg-white p-2.5 text-[11px] leading-relaxed" style={{ borderColor: "#FCD34D", color: "#78350F" }}>&quot;{iaResult}&quot;</div>}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Nombre del plato" value={npNombre} onChange={setNpNombre} placeholder="Ej: Bandeja paisa completa" />
              <SelectField label="Categoría" options={CATEGORIAS.map((c) => c.nombre)} />
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                  Descripción
                </label>
                <textarea
                  value={npDesc}
                  onChange={(e) => setNpDesc(e.target.value)}
                  placeholder="Describe el plato, ingredientes y preparación..."
                  className="min-h-[60px] w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                  style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
                />
              </div>
              <Field label="Precio en tu local" value={npPrecio} onChange={setNpPrecio} placeholder="22000" type="number" />
              <Field label="Precio en Hungry (con descuento)" value={npHungry} onChange={setNpHungry} placeholder="18000" type="number" />
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                  Descuento calculado
                </label>
                <div className="rounded-lg border px-2.5 py-1.5 text-xs font-medium" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)", color: descuento != null ? (descuento >= 5 && descuento <= 30 ? "#166534" : "#991B1B") : undefined }}>
                  {descuento != null ? `${descuento}% de descuento` : "—"}
                </div>
              </div>
              <SelectField label="Etiquetas" options={["Plato del día", "Menú ejecutivo", "Vegetariano", "Sin gluten", "Especial del chef"]} />
            </div>

            <div className="mt-3.5">
              <div className="mb-2 text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                Foto del plato
              </div>
              <div className="flex gap-2.5">
                <button className="flex flex-1 flex-col items-center gap-1.5 rounded-lg border-[1.5px] border-dashed p-4" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <IconCamera size={22} color="var(--color-text-secondary)" />
                  <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                    Subir foto real
                  </span>
                </button>
                <button className="flex flex-1 flex-col items-center gap-1.5 rounded-lg border-[1.5px] border-dashed p-4" style={{ borderColor: "#C8870A", background: "#FFFBEB" }}>
                  <IconSparkles size={22} color="#C8870A" />
                  <span className="text-[11px] font-medium" style={{ color: "#92400E" }}>
                    Generar con IA
                  </span>
                  <span className="text-[10px]" style={{ color: "#92400E", opacity: 0.7 }}>
                    Recomendado para empezar
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Btn onClick={() => setTab("platos")}>Cancelar</Btn>
              <Btn variant="primary" onClick={guardarPlato}>
                <IconCheck size={12} /> Guardar plato
              </Btn>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}

function Field({ label, value, onChange, placeholder, type }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </label>
      <input
        type={type ?? "text"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
        style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
      />
    </div>
  );
}

function SelectField({ label, options }: { label: string; options: string[] }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </label>
      <select className="w-full rounded-lg border px-2.5 py-1.5 text-xs" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function IconBtn({ icon, color }: { icon: React.ReactNode; color?: string }) {
  return (
    <button className="flex h-6 w-6 items-center justify-center rounded-md border" style={{ borderColor: "var(--color-border-tertiary)", color }}>
      {icon}
    </button>
  );
}
