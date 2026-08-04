import { FavoritosContent } from "@/components/comensal/FavoritosContent";
import { getFavoritos, getHistorial } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function FavoritosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <FavoritosContent userId={null} favoritos={[]} historial={[]} />;
  }

  const [favoritos, historial] = await Promise.all([getFavoritos(user.id), getHistorial(user.id)]);

  return <FavoritosContent userId={user.id} favoritos={favoritos} historial={historial} />;
}
