import { VisibilidadContent } from "@/components/anfitrion/VisibilidadContent";
import { getMiEstablecimiento, getPromosPropias } from "@/lib/queries-anfitrion";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function MiVisibilidadPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const establecimiento = await getMiEstablecimiento(user!.id);
  if (!establecimiento) return null;

  const promos = await getPromosPropias(establecimiento.id);

  return <VisibilidadContent promos={promos} />;
}
