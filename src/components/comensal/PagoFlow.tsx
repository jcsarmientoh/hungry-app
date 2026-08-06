"use client";

import { IconArrowLeft, IconBrandWhatsapp, IconDownload, IconHelp } from "@tabler/icons-react";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { publicarEvaluacion } from "@/lib/queries-client";
import { iniciarPagoWompi, type WompiCheckoutConfig } from "@/lib/pago-actions";

export interface PromoParaPago {
  id: string;
  nombre: string;
  precioOriginal: number;
  precioHungry: number;
  modalidad: string; // 'sitio' | 'llevar' | 'ambas'
  valorEmpaque: number;
  establecimientoId: string;
  establecimientoNombre: string;
  comisionPct: number;
}

interface WompiResult {
  transaction?: { status?: string };
}

declare global {
  interface Window {
    WidgetCheckout?: new (config: {
      currency: string;
      amountInCents: number;
      reference: string;
      publicKey: string;
      signature: { integrity: string };
    }) => { open: (callback: (result: WompiResult) => void) => void };
  }
}

const TITULOS = ["Confirmar pedido", "Pago", "Tu QR de entrada", "¡Todo listo!"];
const TIEMPOS = ["30 min", "1 hora", "2 horas"];

type PagoEstado = "pendiente" | "aprobado" | "declinado" | "error";

export function PagoFlow({ comensalId, promo }: { comensalId: string; promo: PromoParaPago }) {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const modalidadesDisponibles = promo.modalidad === "ambas" ? (["sitio", "llevar"] as const) : ([promo.modalidad] as const);
  const [modalidad, setModalidad] = useState<"sitio" | "llevar">(modalidadesDisponibles[0] as "sitio" | "llevar");
  const [tiempo, setTiempo] = useState("30 min");
  const [countdown, setCountdown] = useState(30);
  const [rating, setRating] = useState(0);
  const [comentario, setComentario] = useState("");
  const [qrPattern, setQrPattern] = useState<boolean[]>(() => Array(100).fill(false));
  const [transaccion, setTransaccion] = useState<{ id: string; codigo: string } | null>(null);
  const [pagando, setPagando] = useState(false);
  const [pagoEstado, setPagoEstado] = useState<PagoEstado>("pendiente");
  const [errorPago, setErrorPago] = useState<string | null>(null);
  const [evaluado, setEvaluado] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = modalidad === "llevar" ? promo.precioHungry + promo.valorEmpaque : promo.precioHungry;
  const comision = Math.round(promo.precioHungry * (promo.comisionPct / 100));

  useEffect(() => {
    if (pagoEstado === "aprobado") setQrPattern(generarQR());
  }, [pagoEstado]);

  useEffect(() => {
    if (pagoEstado !== "aprobado") {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    const inicio = tiempo === "30 min" ? 30 : tiempo === "1 hora" ? 60 : 120;
    setCountdown(inicio);
    intervalRef.current = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 0)), 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagoEstado]);

  // Escucha en tiempo real la MISMA fila por dos motivos: pago_estado (lo
  // confirma el webhook de Wompi cuando el banco/Nequi/etc aprueba) y
  // estado (lo confirma el anfitrión al escanear el QR en Operación hoy).
  useEffect(() => {
    if (step !== 3 || !transaccion) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`transaccion-${transaccion.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "transacciones", filter: `id=eq.${transaccion.id}` },
        (payload) => {
          if (payload.new.pago_estado && payload.new.pago_estado !== "pendiente") setPagoEstado(payload.new.pago_estado);
          if (payload.new.estado === "confirmada") setStep(4);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [step, transaccion]);

  function goBack() {
    if (step > 1) setStep(step - 1);
    else router.back();
  }

  async function pagar() {
    setPagando(true);
    setErrorPago(null);

    const { error, transaccionId, codigoQr, checkout } = await iniciarPagoWompi({
      promoId: promo.id,
      establecimientoId: promo.establecimientoId,
      precioPagado: total,
      comisionHungry: comision,
      valorEmpaque: modalidad === "llevar" ? promo.valorEmpaque : 0,
      modalidad,
      tiempoLimiteMinutos: tiempo === "30 min" ? 30 : tiempo === "1 hora" ? 60 : 120,
    });

    if (error || !checkout) {
      setPagando(false);
      setErrorPago(error ?? "No se pudo iniciar el pago.");
      return;
    }

    setTransaccion({ id: transaccionId, codigo: codigoQr });
    setPagoEstado("pendiente");
    setStep(3);
    abrirWidgetWompi(checkout);
    setPagando(false);
  }

  function abrirWidgetWompi(checkout: WompiCheckoutConfig) {
    if (!window.WidgetCheckout) {
      setErrorPago("No se pudo cargar el widget de pago. Verifica tu conexión e intenta de nuevo.");
      return;
    }
    const widget = new window.WidgetCheckout({
      currency: checkout.currency,
      amountInCents: checkout.amountInCents,
      reference: checkout.reference,
      publicKey: checkout.publicKey,
      signature: { integrity: checkout.signatureIntegrity },
    });
    widget.open((result) => {
      // Pista optimista inmediata — la confirmación real y definitiva sigue
      // llegando por el webhook vía la suscripción realtime de arriba.
      const status = result?.transaction?.status;
      if (status === "DECLINED" || status === "VOIDED") setPagoEstado("declinado");
      else if (status === "ERROR") setPagoEstado("error");
    });
  }

  async function enviarEvaluacion() {
    if (!transaccion || !rating) return;
    await publicarEvaluacion({
      transaccionId: transaccion.id,
      comensalId,
      establecimientoId: promo.establecimientoId,
      estrellas: rating,
      comentario,
      tags: [],
    });
    setEvaluado(true);
    setTimeout(() => router.push("/"), 800);
  }

  return (
    <>
      <Script src="https://checkout.wompi.co/widget.js" strategy="lazyOnload" />

      <div className="flex flex-shrink-0 items-center gap-2.5 border-b px-4 py-3" style={{ background: "var(--color-background-primary)", borderColor: "var(--color-border-tertiary)" }}>
        <button onClick={goBack} className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] border" style={{ borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}>
          <IconArrowLeft size={18} />
        </button>
        <span className="text-base font-medium italic">{TITULOS[step - 1]}</span>
        <div className="ml-auto flex items-center gap-1.5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-[7px] rounded-full transition-all"
              style={{
                width: n === step ? 20 : 7,
                background: n < step ? "#22C55E" : n === step ? "#C8870A" : "var(--color-border-tertiary)",
              }}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto" style={{ background: "var(--color-background-primary)" }}>
        {step === 1 && (
          <div className="p-4">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] bg-[var(--color-background-secondary)] text-2xl">🍽️</div>
              <div className="text-[13px] font-medium">{promo.establecimientoNombre}</div>
            </div>

            <div className="mb-3 rounded-[var(--border-radius-lg)] bg-[var(--color-background-secondary)] p-3.5">
              <div className="mb-2 text-[13px] font-medium">{promo.nombre}</div>
              <Row label="Precio en el local" value={fmt(promo.precioOriginal)} strike />
              <Row label="Precio hungry." value={fmt(promo.precioHungry)} />
              <Row label="Descuento" value={`-${fmt(promo.precioOriginal - promo.precioHungry)} (${Math.round(((promo.precioOriginal - promo.precioHungry) / promo.precioOriginal) * 100)}%)`} color="#166534" />
              {modalidad === "llevar" && promo.valorEmpaque > 0 && <Row label="Empaque" value={`+${fmt(promo.valorEmpaque)}`} />}
              <Row label="Comisión hungry." value={`${fmt(comision)} (${promo.comisionPct}%)`} color="var(--color-text-secondary)" />
              <Row label="Total a pagar" value={fmt(total)} big last />
            </div>

            {modalidadesDisponibles.length > 1 && (
              <div className="mb-3">
                <div className="mb-2 text-xs font-medium">¿Cómo vas a consumir?</div>
                <div className="flex gap-2">
                  {(
                    [
                      { id: "sitio" as const, icon: "🍽️", label: "En el sitio", sub: "Sin cargo extra" },
                      { id: "llevar" as const, icon: "📦", label: "Para llevar", sub: promo.valorEmpaque > 0 ? `+${fmt(promo.valorEmpaque)} empaque` : "Sin cargo extra" },
                    ] as const
                  )
                    .filter((m) => modalidadesDisponibles.includes(m.id))
                    .map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setModalidad(m.id)}
                        className="flex-1 rounded-[var(--border-radius-lg)] border-[1.5px] p-2.5 text-center"
                        style={modalidad === m.id ? { borderColor: "#C8870A", background: "#FFFBEB" } : { borderColor: "var(--color-border-tertiary)" }}
                      >
                        <div className="mb-1 text-xl">{m.icon}</div>
                        <div className="text-[11px] font-medium">{m.label}</div>
                        <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                          {m.sub}
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            )}

            <div>
              <div className="mb-2 text-xs font-medium">¿En cuánto tiempo llegas?</div>
              <div className="flex flex-wrap gap-1.5">
                {TIEMPOS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTiempo(t)}
                    className="rounded-full border px-3 py-1.5 text-[11px]"
                    style={tiempo === t ? { background: "#3B1A06", color: "#F5C842", borderColor: "#3B1A06" } : { background: "var(--color-background-secondary)", color: "var(--color-text-secondary)", borderColor: "var(--color-border-tertiary)" }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col">
            <div className="m-4 mb-0 flex justify-between rounded-[var(--border-radius-md)] bg-[var(--color-background-secondary)] px-3 py-2.5 text-xs">
              <span style={{ color: "var(--color-text-secondary)" }}>
                {promo.nombre} · {promo.establecimientoNombre}
              </span>
              <span className="font-medium text-[#C8870A]">{fmt(total)}</span>
            </div>
            <div className="flex flex-col items-center gap-3 p-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-background-secondary)] text-2xl">💳</div>
              <div className="text-sm font-medium">Vas a pagar con Wompi</div>
              <p className="text-xs leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                Elige Nequi, PSE, Daviplata o tarjeta dentro de la ventana segura de Wompi. hungry. nunca ve ni guarda tus datos de pago.
              </p>
              {errorPago && <p className="text-xs text-red-600">{errorPago}</p>}
            </div>
          </div>
        )}

        {step === 3 && pagoEstado === "pendiente" && (
          <div className="flex flex-col items-center gap-3 p-8 text-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C8870A] border-t-transparent" />
            <div className="text-sm font-medium">Esperando confirmación de pago...</div>
            <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
              Completa el pago en la ventana de Wompi. Esto se actualiza solo, no cierres esta pantalla.
            </p>
          </div>
        )}

        {step === 3 && (pagoEstado === "declinado" || pagoEstado === "error") && (
          <div className="flex flex-col items-center gap-3 p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl">✕</div>
            <div className="text-sm font-medium text-red-700">{pagoEstado === "declinado" ? "Pago rechazado" : "Ocurrió un error con el pago"}</div>
            <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
              No se realizó ningún cobro. Puedes intentar de nuevo.
            </p>
            <button onClick={pagar} disabled={pagando} className="rounded-[var(--border-radius-lg)] bg-[#C8870A] px-5 py-2.5 text-xs font-medium text-white disabled:opacity-50">
              {pagando ? "Un momento..." : "Intentar de nuevo"}
            </button>
          </div>
        )}

        {step === 3 && pagoEstado === "aprobado" && (
          <div className="flex flex-col items-center gap-3.5 p-5">
            <div className="text-center text-base font-medium italic">¡Tu pedido está listo!</div>
            <div className="text-center text-xs leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
              Muestra este QR al llegar a
              <br />
              <strong>{promo.establecimientoNombre}</strong>
            </div>

            <div className="relative flex h-[200px] w-[200px] items-center justify-center rounded-2xl border-2 border-[#C8870A] p-3" style={{ background: "var(--color-background-primary)" }}>
              <div className="grid h-full w-full grid-cols-10 gap-0.5">
                {qrPattern.map((on, i) => (
                  <div key={i} className="rounded-[1px]" style={{ background: on ? "#3B1A06" : "transparent" }} />
                ))}
              </div>
              <div className="absolute flex h-9 w-9 items-center justify-center rounded-lg border-[1.5px] border-[#C8870A] bg-[var(--color-background-primary)] text-base font-medium italic text-[#3B1A06]">
                h.
              </div>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-[var(--color-background-secondary)]">
                <span className="text-lg font-medium italic" style={{ color: countdown <= 0 ? "#EF4444" : "#C8870A" }}>
                  {countdown}
                </span>
              </div>
              <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                {countdown <= 0 ? "¡Tiempo agotado!" : "minutos para llegar"}
              </span>
            </div>

            <div className="flex w-full flex-col gap-1.5 rounded-[var(--border-radius-lg)] bg-[var(--color-background-secondary)] p-3.5">
              <QrRow label="Establecimiento" value={promo.establecimientoNombre} />
              <QrRow label="Promo" value={promo.nombre} />
              <QrRow label="Modalidad" value={modalidad === "llevar" ? "Para llevar" : "En el sitio"} />
              <QrRow label="Total pagado" value={fmt(total)} color="#C8870A" />
              {transaccion && <QrRow label="Código" value={transaccion.codigo} mono />}
            </div>

            <p className="flex items-center justify-center gap-1.5 text-center text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C8870A]" />
              Esperando a que el anfitrión escanee tu código en Operación hoy...
            </p>

            <div className="flex w-full gap-2">
              <button className="flex flex-1 items-center justify-center gap-1.5 rounded-[var(--border-radius-md)] border py-2 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                <IconBrandWhatsapp size={14} color="#22C55E" /> Compartir
              </button>
              <button className="flex flex-1 items-center justify-center gap-1.5 rounded-[var(--border-radius-md)] border py-2 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                <IconDownload size={14} /> Guardar QR
              </button>
              <button className="flex flex-1 items-center justify-center gap-1.5 rounded-[var(--border-radius-md)] border py-2 text-[11px]" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                <IconHelp size={14} /> Ayuda
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col items-center gap-3.5 p-6">
            <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-green-500 bg-green-50 text-3xl">✅</div>
            <div className="text-center text-lg font-medium italic text-green-700">¡Pedido confirmado!</div>
            <div className="text-center text-xs leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
              El anfitrión escaneó tu QR y confirmó la entrega. ¡Buen provecho!
            </div>

            <div className="flex w-full flex-col gap-1.5 rounded-[var(--border-radius-lg)] bg-[var(--color-background-secondary)] p-3.5">
              <QrRow label="Establecimiento" value={promo.establecimientoNombre} />
              <QrRow label="Promo" value={promo.nombre} />
              <QrRow label="Ahorraste" value={`${fmt(promo.precioOriginal - promo.precioHungry)}`} color="#166534" />
              <QrRow label="Total pagado" value={fmt(total)} color="#C8870A" />
            </div>

            {evaluado ? (
              <p className="text-sm font-medium text-green-700">¡Gracias por tu evaluación! Volviendo al inicio...</p>
            ) : (
              <div className="w-full">
                <div className="mb-2 text-xs font-medium">¿Cómo estuvo?</div>
                <div className="mb-3 flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setRating(n)}
                      className="text-2xl"
                      style={{ opacity: rating >= n ? 1 : 0.35, filter: rating >= n ? "none" : "grayscale(1)" }}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
                <textarea
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="Cuéntanos cómo estuvo..."
                  className="min-h-[60px] w-full resize-none rounded-[var(--border-radius-md)] border px-2.5 py-2 text-xs outline-none"
                  style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {step === 1 && (
        <div className="flex-shrink-0 border-t px-4 py-3" style={{ background: "var(--color-background-primary)", borderColor: "var(--color-border-tertiary)" }}>
          <button onClick={() => setStep(2)} className="w-full rounded-[var(--border-radius-lg)] bg-[#C8870A] py-3.5 text-sm font-medium text-white">
            Continuar al pago
          </button>
        </div>
      )}
      {step === 2 && (
        <div className="flex-shrink-0 border-t px-4 py-3" style={{ background: "var(--color-background-primary)", borderColor: "var(--color-border-tertiary)" }}>
          <button onClick={pagar} disabled={pagando} className="w-full rounded-[var(--border-radius-lg)] bg-[#C8870A] py-3.5 text-sm font-medium text-white disabled:opacity-50">
            {pagando ? "Abriendo Wompi..." : `Pagar ${fmt(total)}`}
          </button>
        </div>
      )}
      {step === 4 && !evaluado && (
        <div className="flex-shrink-0 border-t px-4 py-3" style={{ background: "var(--color-background-primary)", borderColor: "var(--color-border-tertiary)" }}>
          <button onClick={enviarEvaluacion} disabled={!rating} className="w-full rounded-[var(--border-radius-lg)] bg-green-700 py-3.5 text-sm font-medium text-white disabled:opacity-50">
            Evaluar y cerrar
          </button>
        </div>
      )}
    </>
  );
}

function Row({ label, value, strike, color, big, last }: { label: string; value: string; strike?: boolean; color?: string; big?: boolean; last?: boolean }) {
  return (
    <div className={`flex justify-between py-1 text-xs ${last ? "" : "border-b"}`} style={{ borderColor: "var(--color-border-tertiary)" }}>
      <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
      <span
        style={{
          textDecoration: strike ? "line-through" : undefined,
          color: strike ? "var(--color-text-secondary)" : color ?? undefined,
          fontWeight: 500,
          fontSize: big ? 15 : undefined,
        }}
      >
        {value}
      </span>
    </div>
  );
}

function QrRow({ label, value, color, mono }: { label: string; value: string; color?: string; mono?: boolean }) {
  return (
    <div className="flex justify-between text-xs">
      <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
      <span style={{ color, fontWeight: 500, fontFamily: mono ? "monospace" : undefined, fontSize: mono ? 11 : undefined }}>{value}</span>
    </div>
  );
}

function fmt(n: number) {
  return "$" + n.toLocaleString("es-CO");
}

function generarQR(): boolean[] {
  const pattern: boolean[] = [];
  for (let i = 0; i < 100; i++) {
    const corner = (i < 15 && i % 10 < 5) || (i < 15 && i % 10 > 4) || (i > 84 && i % 10 < 5);
    pattern.push(corner || Math.random() > 0.5);
  }
  return pattern;
}
