"use client";

import { IconArrowLeft } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export function BackHeader({
  title,
  onBack,
  right,
}: {
  title: ReactNode;
  onBack?: () => void;
  right?: ReactNode;
}) {
  const router = useRouter();

  return (
    <div
      className="flex flex-shrink-0 items-center gap-2.5 border-b px-4 py-3"
      style={{
        background: "var(--color-background-primary)",
        borderColor: "var(--color-border-tertiary)",
      }}
    >
      <button
        onClick={onBack ?? (() => router.back())}
        className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] border"
        style={{ borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}
        aria-label="Volver"
      >
        <IconArrowLeft size={18} />
      </button>
      <span className="flex-1 text-base font-medium italic">{title}</span>
      {right}
    </div>
  );
}
