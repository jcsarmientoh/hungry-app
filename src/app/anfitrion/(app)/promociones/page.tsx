import { PromocionesContent } from "@/components/anfitrion/PromocionesContent";
import { getHistorialVentas, getMiEstablecimiento, getPromosPropias } from "@/lib/queries-anfitrion";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function MisPromocionesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const establecimiento = await getMiEstablecimiento(user!.id);
  if (!establecimiento) return null;

  const [promos, historial] = await Promise.all([getPromosPropias(establecimiento.id), getHistorialVentas(establecimiento.id)]);

  return <PromocionesContent establecimiento={establecimiento} promos={promos} historial={historial} />;
}
