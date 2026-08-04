import { PagoFlow } from "@/components/comensal/PagoFlow";

export default async function PagoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PagoFlow nombre={decodeURIComponent(id)} />;
}
