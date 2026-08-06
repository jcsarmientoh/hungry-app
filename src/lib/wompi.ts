import { createHash } from "crypto";
import type { Database } from "./supabase/database.types";

type MetodoPago = Database["public"]["Enums"]["metodo_pago"];

// Fórmula de integridad de Wompi para el widget de checkout:
// sha256(referencia + montoEnCentavos + moneda + secretoDeIntegridad)
// Debe calcularse en servidor — el secreto nunca puede llegar al cliente.
export function firmarIntegridad(reference: string, amountInCents: number, currency: string): string {
  const secret = process.env.WOMPI_INTEGRITY_SECRET;
  if (!secret) throw new Error("WOMPI_INTEGRITY_SECRET no configurado");
  return createHash("sha256").update(`${reference}${amountInCents}${currency}${secret}`).digest("hex");
}

interface WompiWebhookPayload {
  event: string;
  data: { transaction: Record<string, unknown> };
  signature: { properties: string[]; checksum: string };
  timestamp: number;
}

function resolvePath(obj: unknown, path: string): unknown {
  return path.split(".").reduce((acc: unknown, key) => (acc && typeof acc === "object" ? (acc as Record<string, unknown>)[key] : undefined), obj);
}

// Verifica la firma del webhook de eventos de Wompi: concatena los valores
// de las propiedades listadas en signature.properties (en orden), agrega
// el timestamp y el secreto de eventos, y compara el sha256 resultante.
// Sin esto, cualquiera podría llamar al webhook y marcar una transacción
// como pagada sin haber pagado.
export function verificarFirmaEvento(payload: WompiWebhookPayload): boolean {
  const secret = process.env.WOMPI_EVENTS_SECRET;
  if (!secret) throw new Error("WOMPI_EVENTS_SECRET no configurado");

  const valores = payload.signature.properties.map((prop) => {
    const path = prop.replace(/^transaction\./, "data.transaction.");
    return String(resolvePath(payload, path) ?? "");
  });

  const cadena = valores.join("") + payload.timestamp + secret;
  const checksum = createHash("sha256").update(cadena).digest("hex");
  return checksum.toLowerCase() === payload.signature.checksum.toLowerCase();
}

const METODO_MAP: Record<string, MetodoPago> = {
  NEQUI: "nequi",
  PSE: "pse",
  CARD: "tarjeta",
  DAVIPLATA: "daviplata",
  BANCOLOMBIA_TRANSFER: "breb",
  BANCOLOMBIA_QR: "breb",
};

export function mapearMetodoPago(wompiType: string | undefined | null): MetodoPago | null {
  if (!wompiType) return null;
  return METODO_MAP[wompiType] ?? null;
}
