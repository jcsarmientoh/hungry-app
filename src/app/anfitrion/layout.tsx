import type { ReactNode } from "react";
import { Sidebar } from "@/components/anfitrion/Sidebar";

export default function AnfitrionLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className="grid min-h-dvh"
      style={{ gridTemplateColumns: "220px 1fr", fontFamily: "Georgia, serif", background: "var(--color-background-tertiary)" }}
    >
      <Sidebar />
      <main className="flex flex-col overflow-hidden">{children}</main>
    </div>
  );
}
