"use client";

import { IconEye, IconDeviceFloppy, IconCamera, IconSparkles, IconCopy, IconDownload, IconInfoCircle, IconX } from "@tabler/icons-react";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, HorizTabs, Toggle } from "@/components/anfitrion/ui";
import type { FotoEstablecimiento, MiEstablecimiento } from "@/lib/queries-anfitrion";
import { actualizarEstablecimiento, eliminarFoto, subirFoto } from "@/lib/queries-anfitrion-client";
import type { Database } from "@/lib/supabase/database.types";

type TipoEstablecimiento = Database["public"]["Enums"]["tipo_establecimiento"];

const TIPOS: { id: TipoEstablecimiento; label: string }[] = [
  { id: "cocina_oculta", label: "Cocina en casa" },
  { id: "restaurante", label: "Restaurante" },
  { id: "cafeteria_panaderia", label: "Cafetería / Panadería" },
  { id: "food_truck", label: "Food truck" },
  { id: "plaza_mercado", label: "Plaza de mercado" },
  { id: "cigarreria", label: "Cigarrería" },
  { id: "heladeria_juguera", label: "Heladería / Juguería" },
];

const COCINAS = ["Criolla", "Casera", "Italiana", "Japonesa", "Árabe", "Vegetariana", "Vegana", "Mediterránea", "Rápida", "Panadería", "Mariscos", "Oriental", "Mexicana", "Postres"];
const IDIOMAS = ["Español", "English", "Português", "Français", "Italiano", "Deutsch"];

type TabId = "info" | "fotos" | "horarios" | "servicios" | "subdominio";

export function NegocioContent({ establecimiento, fotos }: { establecimiento: MiEstablecimiento; fotos: FotoEstablecimiento[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("info");
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [errorFoto, setErrorFoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function onSubirFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErrorFoto(null);
    setSubiendo(true);
    const { error } = await subirFoto(establecimiento.id, file);
    setSubiendo(false);
    if (error) {
      setErrorFoto(error.message);
      return;
    }
    router.refresh();
  }

  async function onEliminarFoto(f: FotoEstablecimiento) {
    await eliminarFoto(f.id, f.path);
    router.refresh();
  }

  const [nombre, setNombre] = useState(establecimiento.nombre);
  const [descripcion, setDescripcion] = useState(establecimiento.descripcion ?? "");
  const [direccion, setDireccion] = useState(establecimiento.direccion ?? "");
  const [telefono, setTelefono] = useState(establecimiento.telefono ?? "");
  const [capacidad, setCapacidad] = useState(establecimiento.capacidad?.toString() ?? "");
  const [tipo, setTipo] = useState(establecimiento.tipoRaw as TipoEstablecimiento);
  const [cocinas, setCocinas] = useState(new Set(establecimiento.tiposCocina));
  const [idiomas, setIdiomas] = useState(new Set(establecimiento.idiomas.length ? establecimiento.idiomas : ["Español"]));
  const [servicios, setServicios] = useState({
    enSitio: establecimiento.enSitio,
    paraLlevar: establecimiento.paraLlevar,
    domicilio: establecimiento.domicilio,
    wifi: establecimiento.wifi,
    parqueadero: establecimiento.parqueadero,
    valetParking: establecimiento.valetParking,
    puertaCerrada: establecimiento.puertaCerrada,
  });
  const [subdominio, setSubdominio] = useState(establecimiento.subdominio ?? "");

  function toggleSet(set: Set<string>, setter: (s: Set<string>) => void, val: string) {
    const next = new Set(set);
    if (next.has(val)) next.delete(val);
    else next.add(val);
    setter(next);
  }

  async function guardar() {
    setGuardando(true);
    const { error } = await actualizarEstablecimiento(establecimiento.id, {
      nombre,
      descripcion: descripcion || null,
      direccion: direccion || null,
      telefono: telefono || null,
      capacidad: capacidad ? Number(capacidad) : null,
      tipo,
      tipos_cocina: Array.from(cocinas),
      idiomas: Array.from(idiomas),
      en_sitio: servicios.enSitio,
      para_llevar: servicios.paraLlevar,
      domicilio: servicios.domicilio,
      wifi: servicios.wifi,
      parqueadero: servicios.parqueadero,
      valet_parking: servicios.valetParking,
      puerta_cerrada: servicios.puertaCerrada,
      subdominio: subdominio || null,
    });
    setGuardando(false);
    if (!error) {
      setGuardado(true);
      setTimeout(() => setGuardado(false), 2000);
    }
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
            <Btn variant="primary" onClick={guardar} disabled={guardando}>
              <IconDeviceFloppy size={14} /> {guardando ? "Guardando..." : guardado ? "✓ Guardado" : "Guardar cambios"}
            </Btn>
          </>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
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
                <Field label="Nombre del establecimiento" value={nombre} onChange={setNombre} />
                <Field label="Capacidad (personas)" value={capacidad} onChange={setCapacidad} type="number" />
                <Field label="Descripción del negocio" value={descripcion} onChange={setDescripcion} full textarea />
                <Field label="Dirección o punto de referencia" value={direccion} onChange={setDireccion} />
                <Field label="WhatsApp / Teléfono" value={telefono} onChange={setTelefono} />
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
          </div>
        )}

        {tab === "fotos" && (
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-1.5 rounded-lg p-2.5 text-[11px]" style={{ background: "#EFF6FF", color: "#1E40AF" }}>
              <IconInfoCircle size={14} className="flex-shrink-0" />
              Cada foto que subes queda pendiente hasta que el equipo de hungry. la aprueba — solo entonces se ve en tu perfil público.
            </div>

            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onSubirFoto} />

            <Card
              title="Fotos del local"
              action={
                <Btn variant="primary" disabled={subiendo} onClick={() => fileInputRef.current?.click()}>
                  <IconCamera size={12} /> {subiendo ? "Subiendo..." : "Subir foto"}
                </Btn>
              }
            >
              {errorFoto && <p className="mb-2 text-xs text-red-600">{errorFoto}</p>}
              {fotos.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                  Todavía no has subido fotos.
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {fotos.map((f) => (
                    <div key={f.id} className="group relative aspect-square overflow-hidden rounded-lg border" style={{ borderColor: "var(--color-border-tertiary)" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={f.url} alt="" className="h-full w-full object-cover" />
                      <span
                        className="absolute left-1 top-1 rounded-full px-1.5 py-0.5 text-[9px] font-medium"
                        style={
                          f.estado === "aprobado"
                            ? { background: "#F0FDF4", color: "#166534" }
                            : f.estado === "rechazado"
                              ? { background: "#FEF2F2", color: "#991B1B" }
                              : { background: "#FFFBEB", color: "#92400E" }
                        }
                      >
                        {f.estado === "aprobado" ? "Aprobada" : f.estado === "rechazado" ? "Rechazada" : "Pendiente"}
                      </span>
                      <button
                        onClick={() => onEliminarFoto(f)}
                        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <IconX size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card
              title="Generación de fotos con IA"
              action={
                <Btn>
                  <IconSparkles size={12} /> Generar con IA ↗
                </Btn>
              }
            >
              <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Ilustrativo — la generación de fotos con IA no está conectada todavía.
              </p>
            </Card>
          </div>
        )}

        {tab === "horarios" && (
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-1.5 rounded-lg p-2.5 text-[11px]" style={{ background: "#EFF6FF", color: "#1E40AF" }}>
              <IconInfoCircle size={14} className="flex-shrink-0" />
              Los horarios detallados por día todavía no están conectados a la base de datos — próximamente.
            </div>
            <Card title="Horarios de atención">
              <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Por ahora, usa el toggle &quot;Abierto ahora&quot; en el menú lateral para indicar si estás recibiendo pedidos.
              </p>
            </Card>
          </div>
        )}

        {tab === "servicios" && (
          <Card title="Servicios disponibles">
            <div className="flex flex-col">
              <ServicioRow label="Atención en el sitio" desc="Los comensales comen en tu establecimiento" on={servicios.enSitio} onChange={(v) => setServicios((s) => ({ ...s, enSitio: v }))} />
              <ServicioRow label="Para llevar" desc="El comensal recoge y se va" on={servicios.paraLlevar} onChange={(v) => setServicios((s) => ({ ...s, paraLlevar: v }))} />
              <ServicioRow label="Servicio a domicilio" desc="Entregas a dirección del comensal" on={servicios.domicilio} onChange={(v) => setServicios((s) => ({ ...s, domicilio: v }))} />
              <ServicioRow label="WiFi disponible" desc="Conexión gratuita para comensales" on={servicios.wifi} onChange={(v) => setServicios((s) => ({ ...s, wifi: v }))} />
              <ServicioRow label="Parqueadero propio" desc="Estacionamiento disponible" on={servicios.parqueadero} onChange={(v) => setServicios((s) => ({ ...s, parqueadero: v }))} />
              <ServicioRow label="Valet parking" desc="Servicio de parqueo asistido" on={servicios.valetParking} onChange={(v) => setServicios((s) => ({ ...s, valetParking: v }))} />
              <ServicioRow label="A puerta cerrada" desc="Solo con reserva o invitación" on={servicios.puertaCerrada} onChange={(v) => setServicios((s) => ({ ...s, puertaCerrada: v }))} last />
            </div>
          </Card>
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
                <input value={subdominio} onChange={(e) => setSubdominio(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} maxLength={30} className="flex-1 bg-transparent px-2.5 py-2 text-xs outline-none" />
              </div>
              <p className="mt-1.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                Solo letras, números y guiones. Sin espacios.
              </p>
              <div className="mt-3 flex items-center justify-between rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
                <span className="font-mono text-xs text-[#C8870A]">hungry.co/{subdominio || "..."}</span>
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

function Field({ label, value, onChange, type, full, textarea }: { label: string; value: string; onChange: (v: string) => void; type?: string; full?: boolean; textarea?: boolean }) {
  return (
    <div className={`flex flex-col gap-1 ${full ? "col-span-2" : ""}`}>
      <label className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </label>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} className="min-h-[70px] w-full rounded-lg border px-2.5 py-2 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} />
      ) : (
        <input type={type ?? "text"} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border px-2.5 py-2 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} />
      )}
    </div>
  );
}

function ServicioRow({ label, desc, on, onChange, last }: { label: string; desc: string; on: boolean; onChange: (v: boolean) => void; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between py-2 ${last ? "" : "border-b"}`} style={{ borderColor: "var(--color-border-tertiary)" }}>
      <div>
        <div className="text-xs font-medium">{label}</div>
        <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
          {desc}
        </div>
      </div>
      <Toggle on={on} onChange={onChange} />
    </div>
  );
}

