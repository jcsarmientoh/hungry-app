import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/admin/Sidebar";
import { getAdminUser } from "@/lib/queries-admin";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const admin = await getAdminUser(user.id);
  if (!admin) redirect("/admin/registro");

  return (
    <div className="grid min-h-dvh" style={{ gridTemplateColumns: "200px 1fr", background: "var(--color-background-tertiary)" }}>
      <Sidebar nombre={admin.nombre} />
      <main className="flex flex-col overflow-hidden">{children}</main>
    </div>
  );
}
