import { EstablecimientoDetalle } from "@/components/comensal/EstablecimientoDetalle";

export default async function EstablecimientoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EstablecimientoDetalle nombre={decodeURIComponent(id)} />;
}
