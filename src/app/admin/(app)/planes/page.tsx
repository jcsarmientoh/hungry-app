import { PlanesContent } from "@/components/admin/PlanesContent";
import { getPlanesAdmin } from "@/lib/queries-admin";

export const dynamic = "force-dynamic";

export default async function AdminPlanesPage() {
  const planes = await getPlanesAdmin();
  return <PlanesContent planes={planes} />;
}
