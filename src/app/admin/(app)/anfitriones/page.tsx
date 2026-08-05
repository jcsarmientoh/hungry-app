import { AnfitrionesContent } from "@/components/admin/AnfitrionesContent";
import { getAnfitriones } from "@/lib/queries-admin";

export const dynamic = "force-dynamic";

export default async function AdminAnfitrionesPage() {
  const anfitriones = await getAnfitriones();
  return <AnfitrionesContent anfitriones={anfitriones} />;
}
