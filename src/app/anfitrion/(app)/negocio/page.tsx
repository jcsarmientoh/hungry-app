import { NegocioContent } from "@/components/anfitrion/NegocioContent";
import { getMiEstablecimiento, getMisFotos } from "@/lib/queries-anfitrion";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function MiNegocioPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const establecimiento = await getMiEstablecimiento(user!.id);
  if (!establecimiento) return null;

  const fotos = await getMisFotos(establecimiento.id);

  return <NegocioContent establecimiento={establecimiento} fotos={fotos} />;
}
