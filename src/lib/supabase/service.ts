import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// Cliente con la service role key — ignora RLS por completo. Úsalo SOLO en
// código de servidor que no tiene sesión de usuario (el webhook de Wompi
// necesita actualizar la transacción de CUALQUIER comensal, no solo la
// suya). Nunca importar esto desde un componente cliente ni desde código
// que sí tiene un usuario autenticado (para eso está el cliente normal).
export function createServiceClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
