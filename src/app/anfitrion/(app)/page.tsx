import { DashboardContent } from "@/components/anfitrion/DashboardContent";
import { getKpisHoy, getMiEstablecimiento, getPlatosPropios, getPromosPropias } from "@/lib/queries-anfitrion";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AnfitrionDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const establecimiento = await getMiEstablecimiento(user!.id);
  if (!establecimiento) return null;

  const [platos, promos, kpis] = await Promise.all([
    getPlatosPropios(establecimiento.id),
    getPromosPropias(establecimiento.id),
    getKpisHoy(establecimiento.id),
  ]);

  return <DashboardContent establecimiento={establecimiento} platos={platos} promos={promos} kpis={kpis} />;
}
