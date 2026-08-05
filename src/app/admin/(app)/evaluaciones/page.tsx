import { EvaluacionesContent } from "@/components/admin/EvaluacionesContent";
import { getEvaluacionesAdmin } from "@/lib/queries-admin";

export const dynamic = "force-dynamic";

export default async function AdminEvaluacionesPage() {
  const evaluaciones = await getEvaluacionesAdmin();
  return <EvaluacionesContent evaluaciones={evaluaciones} />;
}
