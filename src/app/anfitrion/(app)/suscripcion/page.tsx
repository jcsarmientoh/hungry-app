import { SuscripcionContent } from "@/components/anfitrion/SuscripcionContent";
import { getMiEstablecimiento, getPlanes } from "@/lib/queries-anfitrion";
import { getAppConfig } from "@/lib/queries-config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function MiSuscripcionPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const establecimiento = await getMiEstablecimiento(user!.id);
  if (!establecimiento) return null;

  const [planes, config] = await Promise.all([getPlanes(), getAppConfig()]);

  return <SuscripcionContent establecimiento={establecimiento} planes={planes} trialDiasGratis={config.trialDiasGratis} />;
}
