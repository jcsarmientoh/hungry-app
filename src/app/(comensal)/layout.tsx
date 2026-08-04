import type { ReactNode } from "react";

export default function ComensalLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className="mx-auto flex min-h-dvh max-w-[480px] flex-col"
      style={{ background: "var(--color-background-tertiary)" }}
    >
      {children}
    </div>
  );
}
