import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export interface AppConfig {
  registroAnfitrionesAbierto: boolean;
  registroComensalesAbierto: boolean;
  trialDiasGratis: number;
  premiumPrecioMensual: number;
}

const DEFAULTS: AppConfig = {
  registroAnfitrionesAbierto: true,
  registroComensalesAbierto: true,
  trialDiasGratis: 60,
  premiumPrecioMensual: 9900,
};

export const getAppConfig = cache(async (): Promise<AppConfig> => {
  const supabase = await createClient();
  const { data } = await supabase.from("app_config").select("key, value");
  const map = new Map((data ?? []).map((r) => [r.key, r.value]));

  return {
    registroAnfitrionesAbierto: (map.get("registro_anfitriones_abierto") as boolean | undefined) ?? DEFAULTS.registroAnfitrionesAbierto,
    registroComensalesAbierto: (map.get("registro_comensales_abierto") as boolean | undefined) ?? DEFAULTS.registroComensalesAbierto,
    trialDiasGratis: (map.get("trial_dias_gratis") as number | undefined) ?? DEFAULTS.trialDiasGratis,
    premiumPrecioMensual: (map.get("premium_precio_mensual") as number | undefined) ?? DEFAULTS.premiumPrecioMensual,
  };
});
