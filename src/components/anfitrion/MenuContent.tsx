"use client";

import { IconSparkles, IconPlus, IconCamera, IconCheck } from "@tabler/icons-react";
import { useState } from "react";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, HorizTabs } from "@/components/anfitrion/ui";
import type { PlatoAnfitrion } from "@/lib/queries-anfitrion";
import { crearPlato, togglePlatoDisponible } from "@/lib/queries-anfitrion-client";

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}
function pct(p: PlatoAnfitrion) {
  if (!p.precioOriginal) return 0;
  return Math.round((1 - p.precio / p.precioOriginal) * 100);
}

type TabId = "platos" | "categorias" | "nuevo";
type Filtro = "todos" | "disponible" | "inactivo";

const CATEGORIAS_SUGERIDAS = ["Platos fuertes", "Sopas y caldos", "Ensaladas y acompañamientos", "Bebidas", "Postres"];

export function MenuContent({ establecimientoId, platos: platosIniciales }: { establecimientoId: string; platos: PlatoAnfitrion[] }) {
  const [tab, setTab] = useState<TabId>("platos");
  const [platos, setPlatos] = useState(platosIniciales);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [npNombre, setNpNombre] = useState("");
  const [npCategoria, setNpCategoria] = useState(CATEGORIAS_SUGERIDAS[0]);
  const [npPrecio, setNpPrecio] = useState("");
  const [npHungry, setNpHungry] = useState("");
  const [npDesc, setNpDesc] = useState("");
  const [iaInput, setIaInput] = useState("");
  const [iaResult, setIaResult] = useState("");
  const [guardando, setGuardando] = useState(false);

  const filtrados = platos.filter((p) => filtro === "todos" || (filtro === "disponible" && p.disponible) || (filtro === "inactivo" && !p.disponible));

  const categorias = Array.from(new Set(platos.map((p) => p.categoria))).map((cat) => ({
    nombre: cat,
    count: platos.filter((p) => p.categoria === cat).length,
  }));

  async function onTogglePlato(i: number) {
    const p = platos[i];
    setPlatos((prev) => prev.map((x, xi) => (xi === i ? { ...x, disponible: !x.disponible } : x)));
    await togglePlatoDisponible(p.id, !p.disponible);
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

  async function guardarPlato() {
    if (!npNombre.trim() || !npPrecio || !npHungry) return;
    setGuardando(true);
    const { error } = await crearPlato({
      establecimientoId,
      categoria: npCategoria,
      nombre: npNombre,
      descripcion: npDesc,
      precio: Number(npHungry),
      precioOriginal: Number(npPrecio),
    });
    setGuardando(false);
    if (error) return;

    setPlatos((prev) => [
      { id: crypto.randomUUID(), emoji: "🍽️", categoria: npCategoria, nombre: npNombre, descripcion: npDesc || null, precio: Number(npHungry), precioOriginal: Number(npPrecio), stock: null, disponible: true },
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
            <select value={filtro} onChange={(e) => setFiltro(e.target.value as Filtro)} className="rounded-md border px-2 py-1 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
              <option value="todos">Todos</option>
              <option value="disponible">Disponibles hoy</option>
              <option value="inactivo">Inactivos</option>
            </select>
          )}
        </div>

        {tab === "platos" && (
          <div className="grid grid-cols-2 gap-2.5">
            {filtrados.length === 0 && (
              <p className="col-span-2 py-8 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                No hay platos en este filtro.
              </p>
            )}
            {filtrados.map((p) => {
              const i = platos.indexOf(p);
              return (
                <div key={p.id} className="flex flex-col overflow-hidden rounded-lg border transition-opacity" style={{ borderColor: "var(--color-border-tertiary)", opacity: p.disponible ? 1 : 0.5 }}>
                  <div className="flex h-[90px] items-center justify-center text-4xl" style={{ background: "var(--color-background-secondary)" }}>
                    {p.emoji}
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-2.5">
                    <div className="font-serif text-xs italic">{p.nombre}</div>
                    {p.descripcion && (
                      <div className="text-[10px] leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                        {p.descripcion}
                      </div>
                    )}
                    <div className="mt-1 flex items-center gap-1.5">
                      {p.precioOriginal && (
                        <span className="text-[11px] line-through" style={{ color: "var(--color-text-secondary)" }}>
                          {fmt(p.precioOriginal)}
                        </span>
                      )}
                      <span className="text-[13px] font-medium text-[#C8870A]">{fmt(p.precio)}</span>
                      {p.precioOriginal && <span className="rounded-full bg-[#F0FDF4] px-1.5 py-0.5 text-[10px] text-[#166534]">-{pct(p)}%</span>}
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t p-2 px-3" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                    <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {p.categoria}
                    </span>
                    <button onClick={() => onTogglePlato(i)} className="relative h-4 w-7 flex-shrink-0 rounded-full" style={{ background: p.disponible ? "#22C55E" : "#D1D5DB" }}>
                      <span className="absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white transition-all" style={{ left: p.disponible ? 15 : 3 }} />
                    </button>
                  </div>
                </div>
              );
            })}
            <button onClick={() => setTab("nuevo")} className="flex flex-col items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-dashed p-5" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
              <IconPlus size={22} color="var(--color-text-secondary)" />
              <span className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Agregar nuevo plato
              </span>
            </button>
          </div>
        )}

        {tab === "categorias" && (
          <Card title="Categorías del menú">
            {categorias.length === 0 ? (
              <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Aún no tienes categorías — se crean automáticamente al agregar platos.
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {categorias.map((c) => (
                  <div key={c.nombre} className="flex items-center justify-between rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
                    <div className="text-xs font-medium">{c.nombre}</div>
                    <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {c.count} plato{c.count === 1 ? "" : "s"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {tab === "nuevo" && (
          <Card title="Nuevo plato">
            <div className="mb-3.5 flex flex-col gap-2.5 rounded-lg border p-3.5" style={{ borderColor: "#FCD34D", background: "#FFFBEB" }}>
              <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "#78350F" }}>
                <IconSparkles size={14} /> Generar descripción con IA
              </div>
              <div className="flex gap-2">
                <input value={iaInput} onChange={(e) => setIaInput(e.target.value)} placeholder="Ej: Bandeja paisa con frijoles, arroz, chicharrón y aguacate..." className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs outline-none" style={{ borderColor: "#FCD34D", color: "#78350F" }} />
                <Btn variant="primary" onClick={generarIA}>
                  <IconSparkles size={12} /> Generar
                </Btn>
              </div>
              {iaResult && <div className="rounded-lg border bg-white p-2.5 text-[11px] leading-relaxed" style={{ borderColor: "#FCD34D", color: "#78350F" }}>&quot;{iaResult}&quot;</div>}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Nombre del plato" value={npNombre} onChange={setNpNombre} placeholder="Ej: Bandeja paisa completa" />
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                  Categoría
                </label>
                <select value={npCategoria} onChange={(e) => setNpCategoria(e.target.value)} className="w-full rounded-lg border px-2.5 py-1.5 text-xs" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                  {CATEGORIAS_SUGERIDAS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                  Descripción
                </label>
                <textarea value={npDesc} onChange={(e) => setNpDesc(e.target.value)} placeholder="Describe el plato, ingredientes y preparación..." className="min-h-[60px] w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} />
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
            </div>

            <div className="mt-3.5">
              <div className="mb-2 text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                Foto del plato
              </div>
              <div className="flex gap-2.5">
                <button className="flex flex-1 flex-col items-center gap-1.5 rounded-lg border-[1.5px] border-dashed p-4" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <IconCamera size={22} color="var(--color-text-secondary)" />
                  <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                    Subir foto real (requiere Storage)
                  </span>
                </button>
                <button className="flex flex-1 flex-col items-center gap-1.5 rounded-lg border-[1.5px] border-dashed p-4" style={{ borderColor: "#C8870A", background: "#FFFBEB" }}>
                  <IconSparkles size={22} color="#C8870A" />
                  <span className="text-[11px] font-medium" style={{ color: "#92400E" }}>
                    Generar con IA (próximamente)
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Btn onClick={() => setTab("platos")}>Cancelar</Btn>
              <Btn variant="primary" onClick={guardarPlato} disabled={guardando}>
                <IconCheck size={12} /> {guardando ? "Guardando..." : "Guardar plato"}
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
      <input type={type ?? "text"} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} />
    </div>
  );
}
