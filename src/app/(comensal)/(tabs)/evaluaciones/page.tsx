import { EvaluacionesContent } from "@/components/comensal/EvaluacionesContent";
import { getEvaluacionesPendientes, getEvaluacionesPublicadas } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function EvaluacionesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <EvaluacionesContent userId={null} pendientes={[]} publicadas={[]} />;
  }

  const [pendientes, publicadas] = await Promise.all([getEvaluacionesPendientes(user.id), getEvaluacionesPublicadas(user.id)]);

  return <EvaluacionesContent userId={user.id} pendientes={pendientes} publicadas={publicadas} />;
}
