"use client";

import type { ReactNode } from "react";

export function TopBar({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="flex flex-shrink-0 items-center justify-between border-b bg-white px-5 py-2.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
      <span className="text-sm font-medium">{title}</span>
      <div className="flex items-center gap-3">{right}</div>
    </div>
  );
}
