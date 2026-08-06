import { NextResponse } from "next/server";
import { mapearMetodoPago, verificarFirmaEvento } from "@/lib/wompi";
import { createServiceClient } from "@/lib/supabase/service";

// Wompi llama esto de forma asíncrona (a veces más de una vez para el mismo
// evento — por eso el update solo aplica si pago_estado sigue 'pendiente',
// para que un reintento del webhook no pise un estado ya resuelto).
export async function POST(request: Request) {
  const payload = await request.json();

  let firmaValida: boolean;
  try {
    firmaValida = verificarFirmaEvento(payload);
  } catch (err) {
    console.error("wompi webhook: falta configuración de firma", err);
    return NextResponse.json({ error: "Configuración incompleta" }, { status: 500 });
  }

  if (!firmaValida) {
    console.error("wompi webhook: firma inválida, evento ignorado");
    return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
  }

  const transaction = payload?.data?.transaction;
  if (!transaction?.reference || !transaction?.status) {
    return NextResponse.json({ error: "Payload incompleto" }, { status: 400 });
  }

  const pagoEstado =
    transaction.status === "APPROVED" ? "aprobado" : transaction.status === "DECLINED" || transaction.status === "VOIDED" ? "declinado" : transaction.status === "ERROR" ? "error" : null;

  // PENDING u otro estado transitorio de Wompi: no hay nada que actualizar todavía.
  if (!pagoEstado) return NextResponse.json({ ok: true });

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("transacciones")
    .update({
      pago_estado: pagoEstado,
      wompi_id: String(transaction.id),
      metodo_pago: mapearMetodoPago(transaction.payment_method_type),
    })
    .eq("wompi_reference", transaction.reference)
    .eq("pago_estado", "pendiente");

  if (error) {
    console.error("wompi webhook: error actualizando transacción", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
