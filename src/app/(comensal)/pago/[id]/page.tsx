import { redirect } from "next/navigation";
import { PagoFlow } from "@/components/comensal/PagoFlow";
import { createClient } from "@/lib/supabase/server";

export default async function PagoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Sección 3.7: navegar es libre, pero pagar requiere cuenta.
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/pago/${id}`)}`);
  }

  return <PagoFlow nombre={decodeURIComponent(id)} />;
}
