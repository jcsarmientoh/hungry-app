import { notFound } from "next/navigation";
import { EstablecimientoDetalle } from "@/components/comensal/EstablecimientoDetalle";
import { getEstablecimientoDetalle } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

export default async function EstablecimientoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();
  const [detalle, { data: userData }] = await Promise.all([
    getEstablecimientoDetalle(id),
    supabase.auth.getUser(),
  ]);

  if (!detalle) notFound();

  let esFavoritoInicial = false;
  if (userData.user) {
    const { data } = await supabase
      .from("favoritos")
      .select("comensal_id")
      .eq("comensal_id", userData.user.id)
      .eq("establecimiento_id", id)
      .maybeSingle();
    esFavoritoInicial = !!data;
  }

  return <EstablecimientoDetalle detalle={detalle} userId={userData.user?.id ?? null} esFavoritoInicial={esFavoritoInicial} />;
}
