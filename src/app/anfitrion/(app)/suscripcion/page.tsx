import { SuscripcionContent } from "@/components/anfitrion/SuscripcionContent";
import { getMiEstablecimiento, getPlanes } from "@/lib/queries-anfitrion";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function MiSuscripcionPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const establecimiento = await getMiEstablecimiento(user!.id);
  if (!establecimiento) return null;

  const planes = await getPlanes();

  return <SuscripcionContent establecimiento={establecimiento} planes={planes} />;
}
