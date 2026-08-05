import { FinanzasContent } from "@/components/admin/FinanzasContent";
import { getFinanzasResumen, getIngresosSemana, getTransaccionesAdmin } from "@/lib/queries-admin";

export const dynamic = "force-dynamic";

export default async function AdminFinanzasPage() {
  const [transacciones, resumen, ingresosSemana] = await Promise.all([getTransaccionesAdmin(), getFinanzasResumen(), getIngresosSemana()]);
  return <FinanzasContent transacciones={transacciones} resumen={resumen} ingresosSemana={ingresosSemana} />;
}
