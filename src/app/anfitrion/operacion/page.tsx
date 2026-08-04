"use client";

import { IconQrcode, IconMapPin, IconBrandWhatsapp, IconSparkles } from "@tabler/icons-react";
import { useState } from "react";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, Toggle } from "@/components/anfitrion/ui";

interface PlatoStock {
  emoji: string;
  nombre: string;
  stock: number | null;
  on: boolean;
}

const PLATOS_INICIALES: PlatoStock[] = [
  { emoji: "🍲", nombre: "Bandeja paisa", stock: 8, on: true },
  { emoji: "🍜", nombre: "Sopa de res", stock: 12, on: true },
  { emoji: "🥗", nombre: "Ensalada del día", stock: 15, on: true },
  { emoji: "☕", nombre: "Jugo + café", stock: null, on: false },
  { emoji: "🍗", nombre: "Pollo asado", stock: 6, on: true },
];

const PROMOS_HOY = [
  { color: "#22C55E", nombre: "Almuerzo ejecutivo", meta: "Vence en 1h 24min · 14 vendidos", on: true },
  { color: "#3B82F6", nombre: "Hora valle", meta: "Inicia en 1h 20min", on: true },
  { color: "#F59E0B", nombre: "Anti-desperdicio", meta: "El sistema pregunta a las 7pm", on: true },
];

const VENTAS_HOY = [
  { hora: "1:32pm", detalle: "Bandeja paisa · María F.", monto: "$18.000" },
  { hora: "1:18pm", detalle: "Sopa de res · Andrés C.", monto: "$10.000" },
  { hora: "1:05pm", detalle: "Bandeja paisa × 2 · Juan P.", monto: "$36.000" },
  { hora: "12:48pm", detalle: "Pollo asado · Valentina R.", monto: "$15.000" },
  { hora: "12:31pm", detalle: "Sopa de res · Sebastian G.", monto: "$10.000" },
  { hora: "12:10pm", detalle: "Bandeja paisa · Camila H.", monto: "$18.000" },
];

export default function OperacionHoyPage() {
  const [abierto, setAbierto] = useState(true);
  const [antiAlertVisible, setAntiAlertVisible] = useState(true);
  const [platos, setPlatos] = useState(PLATOS_INICIALES);
  const [promos, setPromos] = useState(PROMOS_HOY);
  const [aviso, setAviso] = useState("");
  const [avisoPublicado, setAvisoPublicado] = useState(false);
  const [qrResult, setQrResult] = useState(false);
  const [callejero, setCallejero] = useState(false);

  return (
    <>
      <TopBar title="Operación hoy" back sub={undefined} right={<span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>Lunes 19 de mayo · 1:36pm</span>} />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-6">
        <button
          onClick={() => setAbierto((a) => !a)}
          className="flex items-center justify-between rounded-2xl p-5 text-left transition-all"
          style={{ background: abierto ? "linear-gradient(135deg,#166534,#22C55E)" : "linear-gradient(135deg,#7F1D1D,#EF4444)" }}
        >
          <div>
            <div className="mb-1 text-3xl">{abierto ? "🟢" : "🔴"}</div>
            <div className="font-serif text-xl italic text-white">{abierto ? "Estoy abierto" : "Estoy cerrado"}</div>
            <div className="mt-1 text-xs text-white/75">{abierto ? "Los comensales pueden ver tus promos y hacer pedidos" : "Tu perfil sigue visible pero no se pueden hacer pedidos"}</div>
          </div>
          <div className="relative h-[30px] w-14 flex-shrink-0 rounded-full" style={{ background: "rgba(255,255,255,.3)" }}>
            <span className="absolute top-1 h-[22px] w-[22px] rounded-full bg-white shadow transition-all" style={{ left: abierto ? 30 : 4 }} />
          </div>
        </button>

        {antiAlertVisible && (
          <div className="flex items-center gap-3 rounded-xl p-3.5" style={{ background: "#FFFBEB", border: "0.5px solid #FCD34D" }}>
            <span className="flex-shrink-0 text-2xl">🌱</span>
            <div className="flex-1">
              <div className="text-[13px] font-medium" style={{ color: "#78350F" }}>
                ¿Activamos la promo anti-desperdicio?
              </div>
              <div className="mt-0.5 text-[11px]" style={{ color: "#92400E" }}>
                Son las 7:00pm y quedan platos disponibles. ¿Quieres activar el menú sorpresa con 50% off?
              </div>
              <div className="mt-2 flex gap-2">
                <button onClick={() => setAntiAlertVisible(false)} className="rounded-lg px-3.5 py-1.5 text-xs font-medium text-white" style={{ background: "#166534" }}>
                  Sí, activar ahora
                </button>
                <button onClick={() => setAntiAlertVisible(false)} className="rounded-lg border px-3.5 py-1.5 text-xs" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                  No por hoy
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3.5">
          <KpiSm label="Ventas hoy" val="$142.000" delta="↑ +$28.000 vs ayer" />
          <KpiSm label="Pedidos via Hungry" val="23" delta="↑ +5 vs ayer" />
          <KpiSm label="Por recibir hoy" val="$134.900" delta="Transferencia a las 8pm" />
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <Card title="Platos disponibles hoy" action={<span className="text-[11px] text-[#C8870A]">Editar menú ↗</span>}>
            <div className="flex flex-col">
              {platos.map((p, i) => (
                <div key={p.nombre} className="flex items-center gap-2.5 border-b py-2 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <span className="flex-shrink-0 text-lg">{p.emoji}</span>
                  <div className="flex-1">
                    <div className="text-xs font-medium">{p.nombre}</div>
                    <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                      {p.stock != null ? (
                        <>
                          Quedan:{" "}
                          <input
                            type="number"
                            defaultValue={p.stock}
                            min={0}
                            className="w-12 rounded border px-1.5 py-0.5 text-center text-[11px]"
                            style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
                          />{" "}
                          porciones
                        </>
                      ) : (
                        "Sin stock — pausado"
                      )}
                    </div>
                  </div>
                  <Toggle on={p.on} onChange={(next) => setPlatos((prev) => prev.map((x, xi) => (xi === i ? { ...x, on: next } : x)))} size="sm" />
                </div>
              ))}
            </div>
          </Card>

          <div className="flex flex-col gap-3.5">
            <Card title="Promos de hoy">
              <div className="flex flex-col">
                {promos.map((p, i) => (
                  <div key={p.nombre} className="flex items-center gap-2 border-b py-2 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ background: p.color }} />
                    <div className="flex-1">
                      <div className="text-xs font-medium">{p.nombre}</div>
                      <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        {p.meta}
                      </div>
                    </div>
                    <Toggle on={p.on} onChange={(next) => setPromos((prev) => prev.map((x, xi) => (xi === i ? { ...x, on: next } : x)))} size="sm" />
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Aviso del día">
              <div className="flex items-center gap-2 rounded-lg border p-2.5" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                <input value={aviso} onChange={(e) => setAviso(e.target.value)} placeholder="Ej: Hoy tenemos cazuela de mariscos..." className="flex-1 bg-transparent text-xs outline-none" />
              </div>
              <div className="mt-2 flex gap-1.5">
                <Btn
                  variant="primary"
                  onClick={() => {
                    if (!aviso.trim()) return;
                    setAvisoPublicado(true);
                    setAviso("");
                    setTimeout(() => setAvisoPublicado(false), 2000);
                  }}
                >
                  {avisoPublicado ? "✓ Publicado" : "Publicar"}
                </Btn>
                <Btn>
                  <IconSparkles size={12} /> IA
                </Btn>
              </div>
            </Card>

            <Card title="Confirmar pedido QR">
              <button onClick={() => setQrResult((v) => !v)} className="flex w-full flex-col items-center gap-1.5 rounded-lg border-2 border-dashed p-4" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <IconQrcode size={26} color="var(--color-text-secondary)" />
                <span className="text-xs font-medium">Escanear QR del comensal</span>
                <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                  Toca para abrir la cámara
                </span>
              </button>
              {qrResult && (
                <div className="mt-2 rounded-lg border p-2.5" style={{ borderColor: "#BBF7D0", background: "#F0FDF4" }}>
                  <div className="text-xs font-medium" style={{ color: "#166534" }}>
                    ✓ QR válido — Bandeja paisa × 1
                  </div>
                  <div className="mt-0.5 text-[11px]" style={{ color: "#166534" }}>
                    Comensal: María F. López · $18.000
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    <button onClick={() => setQrResult(false)} className="flex-1 rounded-lg py-1.5 text-[11px] text-white" style={{ background: "#166534" }}>
                      Confirmar entrega
                    </button>
                    <button onClick={() => setQrResult(false)} className="rounded-lg border px-2.5 py-1.5 text-[11px]" style={{ borderColor: "#BBF7D0", color: "#166534" }}>
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>

        <Card title="Pedidos de hoy en tiempo real" action={<span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>23 pedidos · $142.000</span>}>
          <div className="flex flex-col">
            {VENTAS_HOY.map((v, i) => (
              <div key={i} className="flex items-center gap-2 border-b py-1.5 text-[11px] last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                <span className="w-[50px] flex-shrink-0" style={{ color: "var(--color-text-secondary)" }}>
                  {v.hora}
                </span>
                <span className="flex-1">{v.detalle}</span>
                <span className="rounded-full px-1.5 py-0.5 text-[10px]" style={{ background: "#EFF6FF", color: "#1E40AF" }}>
                  QR ✓
                </span>
                <span className="w-[60px] flex-shrink-0 text-right font-medium text-[#C8870A]">{v.monto}</span>
              </div>
            ))}
          </div>
          <div className="mt-2.5 border-t pt-2.5 text-center" style={{ borderColor: "var(--color-border-tertiary)" }}>
            <span className="text-[11px] text-[#C8870A]">Ver todos los pedidos →</span>
          </div>
        </Card>

        <div className="rounded-xl border bg-white p-3.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                📍 Modo callejero
              </div>
              <div className="mt-0.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                ¿Eres vendedor móvil? Indica dónde estás hoy
              </div>
            </div>
            <Toggle on={callejero} onChange={setCallejero} size="sm" />
          </div>
          {callejero && (
            <div className="mt-2.5">
              <input placeholder="Ej: Esquina Calle 67 con Carrera 8, frente al parque..." className="w-full rounded-lg border px-2.5 py-2 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} />
              <div className="mt-2 flex gap-2">
                <Btn variant="primary">
                  <IconMapPin size={12} /> Publicar ubicación
                </Btn>
                <Btn>
                  <IconBrandWhatsapp size={12} /> Compartir por WA
                </Btn>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function KpiSm({ label, val, delta }: { label: string; val: string; delta: string }) {
  return (
    <div className="rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
      <div className="mb-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </div>
      <div className="font-serif text-lg italic">{val}</div>
      <div className="mt-0.5 text-[10px] text-[#166534]">{delta}</div>
    </div>
  );
}
