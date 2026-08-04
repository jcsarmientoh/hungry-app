import { MenuContent } from "@/components/anfitrion/MenuContent";
import { getMiEstablecimiento, getPlatosPropios } from "@/lib/queries-anfitrion";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function MiMenuPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const establecimiento = await getMiEstablecimiento(user!.id);
  if (!establecimiento) return null;

  const platos = await getPlatosPropios(establecimiento.id);

  return <MenuContent establecimientoId={establecimiento.id} platos={platos} />;
}
