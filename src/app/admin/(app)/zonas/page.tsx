import { ZonasContent } from "@/components/admin/ZonasContent";
import { getZonasAdmin } from "@/lib/queries-admin";

export const dynamic = "force-dynamic";

export default async function AdminZonasPage() {
  const zonas = await getZonasAdmin();
  return <ZonasContent zonas={zonas} />;
}
