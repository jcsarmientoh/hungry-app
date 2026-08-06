import { PerfilContent } from "@/components/comensal/PerfilContent";
import { getAppConfig } from "@/lib/queries-config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function PerfilPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const config = await getAppConfig();

  if (!user) {
    return <PerfilContent comensal={null} premiumPrecioMensual={config.premiumPrecioMensual} />;
  }

  const { data: comensal } = await supabase
    .from("comensales")
    .select("nombre, premium")
    .eq("id", user.id)
    .single();

  return (
    <PerfilContent
      comensal={{
        email: user.email ?? "",
        nombre: comensal?.nombre || user.email?.split("@")[0] || "Comensal",
        premium: comensal?.premium ?? false,
      }}
      premiumPrecioMensual={config.premiumPrecioMensual}
    />
  );
}
