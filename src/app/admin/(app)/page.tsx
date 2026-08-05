import { DashboardContent } from "@/components/admin/DashboardContent";
import { getAnfitriones, getKpisDashboard } from "@/lib/queries-admin";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [kpis, recientes] = await Promise.all([getKpisDashboard(), getAnfitriones()]);
  return <DashboardContent kpis={kpis} recientes={recientes} />;
}
