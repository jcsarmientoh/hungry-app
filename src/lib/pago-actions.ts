"use server";

import { randomUUID } from "crypto";
import { firmarIntegridad } from "@/lib/wompi";
import { createClient } from "@/lib/supabase/server";

export interface IniciarPagoParams {
  promoId: string;
  establecimientoId: string;
  precioPagado: number;
  comisionHungry: number;
  valorEmpaque: number;
  modalidad: "sitio" | "llevar";
  tiempoLimiteMinutos: number;
}

export interface WompiCheckoutConfig {
  publicKey: string;
  currency: string;
  amountInCents: number;
  reference: string;
  signatureIntegrity: string;
}

export async function iniciarPagoWompi(
  params: IniciarPagoParams,
): Promise<{ error: string; transaccionId?: never; codigoQr?: never; checkout?: never } | { error: null; transaccionId: string; codigoQr: string; checkout: WompiCheckoutConfig }> {
  const publicKey = process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY;
  if (!publicKey) return { error: "Pagos todavía no configurados (falta NEXT_PUBLIC_WOMPI_PUBLIC_KEY)." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Debes iniciar sesión para pagar." };

  const reference = `hungry-${randomUUID()}`;
  const amountInCents = params.precioPagado * 100;

  let signatureIntegrity: string;
  try {
    signatureIntegrity = firmarIntegridad(reference, amountInCents, "COP");
  } catch {
    return { error: "Pagos todavía no configurados (falta WOMPI_INTEGRITY_SECRET)." };
  }

  const { data, error } = await supabase
    .from("transacciones")
    .insert({
      comensal_id: user.id,
      establecimiento_id: params.establecimientoId,
      promo_id: params.promoId,
      precio_pagado: params.precioPagado,
      comision_hungry: params.comisionHungry,
      valor_empaque: params.valorEmpaque,
      modalidad: params.modalidad,
      estado: "pendiente",
      pago_estado: "pendiente",
      wompi_reference: reference,
      tiempo_limite_minutos: params.tiempoLimiteMinutos,
    })
    .select("id, codigo_qr")
    .single();

  if (error || !data) {
    console.error("iniciarPagoWompi:", error);
    return { error: "No se pudo iniciar el pago. Intenta de nuevo." };
  }

  return {
    error: null,
    transaccionId: data.id,
    codigoQr: data.codigo_qr,
    checkout: { publicKey, currency: "COP", amountInCents, reference, signatureIntegrity },
  };
}
