import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/anfitrion/Sidebar";
import { getMiEstablecimiento } from "@/lib/queries-anfitrion";
import { createClient } from "@/lib/supabase/server";

export default async function AnfitrionLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/anfitrion/login");

  const establecimiento = await getMiEstablecimiento(user.id);
  if (!establecimiento) redirect("/anfitrion/registro");

  return (
    <div
      className="grid min-h-dvh"
      style={{ gridTemplateColumns: "220px 1fr", fontFamily: "Georgia, serif", background: "var(--color-background-tertiary)" }}
    >
      <Sidebar establecimiento={establecimiento} />
      <main className="flex flex-col overflow-hidden">{children}</main>
    </div>
  );
}
