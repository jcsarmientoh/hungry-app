import { ConfiguracionContent } from "@/components/admin/ConfiguracionContent";
import { getAdminLog, getUsuariosAdmin } from "@/lib/queries-admin";
import { getAppConfig } from "@/lib/queries-config";

export const dynamic = "force-dynamic";

export default async function AdminConfiguracionPage() {
  const [log, usuarios, config] = await Promise.all([getAdminLog(), getUsuariosAdmin(), getAppConfig()]);
  return <ConfiguracionContent log={log} usuarios={usuarios} config={config} />;
}
