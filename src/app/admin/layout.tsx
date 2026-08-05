import type { ReactNode } from "react";
import { Sidebar } from "@/components/admin/Sidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh" style={{ gridTemplateColumns: "200px 1fr", background: "var(--color-background-tertiary)" }}>
      <Sidebar />
      <main className="flex flex-col overflow-hidden">{children}</main>
    </div>
  );
}
