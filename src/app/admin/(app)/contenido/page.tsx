import { ContenidoContent } from "@/components/admin/ContenidoContent";
import { getEstablecimientosParaPick, getFotosModeracion, getPicksEditoriales } from "@/lib/queries-admin";

export const dynamic = "force-dynamic";

export default async function AdminContenidoPage() {
  const [fotos, picks, establecimientos] = await Promise.all([getFotosModeracion(), getPicksEditoriales(), getEstablecimientosParaPick()]);
  return <ContenidoContent fotos={fotos} picks={picks} establecimientos={establecimientos} />;
}
