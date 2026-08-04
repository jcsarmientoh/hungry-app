import type { ReactNode } from "react";
import { BottomNav } from "@/components/comensal/BottomNav";

export default function TabsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="flex-1 overflow-y-auto">{children}</main>
      <BottomNav />
    </>
  );
}
