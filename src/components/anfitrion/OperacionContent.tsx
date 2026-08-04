"use client";

import { IconQrcode, IconMapPin, IconBrandWhatsapp, IconSparkles } from "@tabler/icons-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/anfitrion/TopBar";
import { Btn, Card, Toggle } from "@/components/anfitrion/ui";
import type { KpisHoy, MiEstablecimiento, PlatoAnfitrion, PromoAnfitrion } from "@/lib/queries-anfitrion";
import { actualizarStockPlato, confirmarEntregaQR, confirmarPedidoQR, togglePlatoDisponible, togglePromoActiva, toggleAbierto } from "@/lib/queries-anfitrion-client";

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

export function OperacionContent({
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
  const router = useRouter();
  const [abierto, setAbierto] = useState(establecimiento.abiertoAhora);
  const [platos, setPlatos] = useState(platosIniciales);
  const [promos, setPromos] = useState(promosIniciales);
  const [aviso, setAviso] = useState("");
  const [avisoPublicado, setAvisoPublicado] = useState(false);
  const [callejero, setCallejero] = useState(false);

  const [codigoQr, setCodigoQr] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);
  const [qrEncontrado, setQrEncontrado] = useState<{ id: string; precio_pagado: number; promoNombre: string; comensalNombre: string } | null>(null);
  const [confirmando, setConfirmando] = useState(false);

  async function onToggleAbierto(next: boolean) {
    setAbierto(next);
    await toggleAbierto(establecimiento.id, next);
  }

  async function onTogglePlato(i: number) {
    const p = platos[i];
    setPlatos((prev) => prev.map((x, xi) => (xi === i ? { ...x, disponible: !x.disponible } : x)));
    await togglePlatoDisponible(p.id, !p.disponible);
  }

  async function onStockChange(i: number, value: string) {
    const n = Number(value);
    if (Number.isNaN(n)) return;
    setPlatos((prev) => prev.map((x, xi) => (xi === i ? { ...x, stock: n } : x)));
    await actualizarStockPlato(platos[i].id, n);
  }

  async function onTogglePromo(i: number) {
    const p = promos[i];
    setPromos((prev) => prev.map((x, xi) => (xi === i ? { ...x, activa: !x.activa } : x)));
    await togglePromoActiva(p.id, !p.activa);
  }

  async function buscarQr() {
    if (!codigoQr.trim()) return;
    setBuscando(true);
    setQrError(null);
    setQrEncontrado(null);
    const { error, transaccion } = await confirmarPedidoQR(establecimiento.id, codigoQr);
    setBuscando(false);
    if (error || !transaccion) {
      setQrError(error?.message ?? "No se encontró ese código.");
      return;
    }
    setQrEncontrado({
      id: transaccion.id,
      precio_pagado: transaccion.precio_pagado,
      promoNombre: transaccion.promos?.nombre ?? "Compra",
      comensalNombre: transaccion.comensales?.nombre ?? "Comensal",
    });
  }

  async function confirmarEntrega() {
    if (!qrEncontrado) return;
    setConfirmando(true);
    const { error } = await confirmarEntregaQR(qrEncontrado.id);
    setConfirmando(false);
    if (error) {
      setQrError(error.message);
      return;
    }
    setQrEncontrado(null);
    setCodigoQr("");
    router.refresh();
  }

  return (
    <>
      <TopBar title="Operación hoy" back right={<span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{new Date().toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}</span>} />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-6">
        <button
          onClick={() => onToggleAbierto(!abierto)}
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

        <div className="grid grid-cols-3 gap-3.5">
          <KpiSm label="Ventas hoy" val={fmt(kpis.ventasHoy)} delta={`${kpis.pedidosHoy} confirmados`} />
          <KpiSm label="Comensales hoy" val={String(kpis.comensalesUnicos)} delta="Comensales únicos" />
          <KpiSm label="Comisión hoy" val={fmt(kpis.comisionHoy)} delta={`${establecimiento.comisionPct}% · Plan ${establecimiento.planNombre}`} />
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <Card title="Platos disponibles hoy" action={<span className="text-[11px] text-[#C8870A]">→ Mi menú</span>}>
            {platos.length === 0 ? (
              <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                Aún no tienes platos.
              </p>
            ) : (
              <div className="flex flex-col">
                {platos.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-2.5 border-b py-2 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <span className="flex-shrink-0 text-lg">{p.emoji}</span>
                    <div className="flex-1">
                      <div className="text-xs font-medium">{p.nombre}</div>
                      <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                        {p.disponible ? (
                          <>
                            Quedan:{" "}
                            <input
                              type="number"
                              defaultValue={p.stock ?? ""}
                              placeholder="∞"
                              min={0}
                              onBlur={(e) => onStockChange(i, e.target.value)}
                              className="w-12 rounded border px-1.5 py-0.5 text-center text-[11px]"
                              style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
                            />{" "}
                            porciones
                          </>
                        ) : (
                          "Pausado"
                        )}
                      </div>
                    </div>
                    <Toggle on={p.disponible} onChange={() => onTogglePlato(i)} size="sm" />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="flex flex-col gap-3.5">
            <Card title="Promos de hoy">
              {promos.length === 0 ? (
                <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
                  Aún no tienes promos.
                </p>
              ) : (
                <div className="flex flex-col">
                  {promos.map((p, i) => (
                    <div key={p.id} className="flex items-center gap-2 border-b py-2 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                      <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ background: p.activa ? "#22C55E" : "#9CA3AF" }} />
                      <div className="flex-1">
                        <div className="text-xs font-medium">{p.nombre}</div>
                        <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                          {p.vendidosHoy} vendidos hoy · {fmt(p.precioHungry)}
                        </div>
                      </div>
                      <Toggle on={p.activa} onChange={() => onTogglePromo(i)} size="sm" />
                    </div>
                  ))}
                </div>
              )}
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
              <div className="flex gap-1.5">
                <input
                  value={codigoQr}
                  onChange={(e) => setCodigoQr(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && buscarQr()}
                  placeholder="Código del QR del comensal"
                  className="flex-1 rounded-lg border px-2.5 py-2 text-xs outline-none"
                  style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
                />
                <Btn variant="primary" onClick={buscarQr} disabled={buscando}>
                  <IconQrcode size={13} /> {buscando ? "..." : "Buscar"}
                </Btn>
              </div>
              <p className="mt-1.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                Escaneo con cámara pendiente — por ahora escribe el código que ve el comensal en su pantalla de pago.
              </p>
              {qrError && <p className="mt-2 text-xs text-red-600">{qrError}</p>}
              {qrEncontrado && (
                <div className="mt-2 rounded-lg border p-2.5" style={{ borderColor: "#BBF7D0", background: "#F0FDF4" }}>
                  <div className="text-xs font-medium" style={{ color: "#166534" }}>
                    ✓ Código válido — {qrEncontrado.promoNombre}
                  </div>
                  <div className="mt-0.5 text-[11px]" style={{ color: "#166534" }}>
                    Comensal: {qrEncontrado.comensalNombre} · {fmt(qrEncontrado.precio_pagado)}
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    <button onClick={confirmarEntrega} disabled={confirmando} className="flex-1 rounded-lg py-1.5 text-[11px] text-white disabled:opacity-50" style={{ background: "#166534" }}>
                      {confirmando ? "Confirmando..." : "Confirmar entrega"}
                    </button>
                    <button onClick={() => setQrEncontrado(null)} className="rounded-lg border px-2.5 py-1.5 text-[11px]" style={{ borderColor: "#BBF7D0", color: "#166534" }}>
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>

        <Card title="Pedidos de hoy" action={<span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{kpis.transacciones.length} pedidos · {fmt(kpis.ventasHoy)}</span>}>
          {kpis.transacciones.length === 0 ? (
            <p className="py-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
              Aún no hay pedidos hoy.
            </p>
          ) : (
            <div className="flex flex-col">
              {kpis.transacciones.map((t) => (
                <div key={t.id} className="flex items-center gap-2 border-b py-1.5 text-[11px] last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <span className="w-[70px] flex-shrink-0" style={{ color: "var(--color-text-secondary)" }}>
                    {t.hora}
                  </span>
                  <span className="flex-1">{t.detalle}</span>
                  <span className="rounded-full px-1.5 py-0.5 text-[10px]" style={t.estado === "confirmada" ? { background: "#EFF6FF", color: "#1E40AF" } : { background: "#FFF7ED", color: "#92400E" }}>
                    {t.estado === "confirmada" ? "QR ✓" : "Pendiente"}
                  </span>
                  <span className="w-[60px] flex-shrink-0 text-right font-medium text-[#C8870A]">{fmt(t.monto)}</span>
                </div>
              ))}
            </div>
          )}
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
