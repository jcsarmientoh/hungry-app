import { ComensalesContent } from "@/components/admin/ComensalesContent";
import { getComensalesAdmin } from "@/lib/queries-admin";

export const dynamic = "force-dynamic";

export default async function AdminComensalesPage() {
  const comensales = await getComensalesAdmin();
  return <ComensalesContent comensales={comensales} />;
}
