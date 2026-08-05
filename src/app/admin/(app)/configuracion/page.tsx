import { ConfiguracionContent } from "@/components/admin/ConfiguracionContent";
import { getAdminLog, getUsuariosAdmin } from "@/lib/queries-admin";

export const dynamic = "force-dynamic";

export default async function AdminConfiguracionPage() {
  const [log, usuarios] = await Promise.all([getAdminLog(), getUsuariosAdmin()]);
  return <ConfiguracionContent log={log} usuarios={usuarios} />;
}
