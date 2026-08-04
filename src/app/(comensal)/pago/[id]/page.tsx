import { notFound, redirect } from "next/navigation";
import { PagoFlow } from "@/components/comensal/PagoFlow";
import { createClient } from "@/lib/supabase/server";

export default async function PagoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: promoId } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Sección 3.7: navegar es libre, pero pagar requiere cuenta.
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/pago/${promoId}`)}`);
  }

  const { data: promo, error } = await supabase
    .from("promos")
    .select(
      "id, nombre, tipo, precio_original, precio_hungry, modalidad, valor_empaque, establecimiento_id, establecimientos(nombre, emoji, plan_id, planes(comision_pct))",
    )
    .eq("id", promoId)
    .eq("activa", true)
    .single();

  if (error || !promo || !promo.establecimientos) notFound();

  return (
    <PagoFlow
      comensalId={user.id}
      promo={{
        id: promo.id,
        nombre: promo.nombre,
        precioOriginal: promo.precio_original,
        precioHungry: promo.precio_hungry,
        modalidad: promo.modalidad,
        valorEmpaque: promo.valor_empaque,
        establecimientoId: promo.establecimiento_id,
        establecimientoNombre: promo.establecimientos.nombre,
        comisionPct: promo.establecimientos.planes?.comision_pct ?? 0,
      }}
    />
  );
}
