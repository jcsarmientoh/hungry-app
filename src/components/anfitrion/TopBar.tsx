"use client";

import { IconArrowLeft, IconBell } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export function TopBar({
  title,
  sub,
  back,
  right,
  notif,
}: {
  title: string;
  sub?: string;
  back?: boolean;
  right?: ReactNode;
  notif?: boolean;
}) {
  const router = useRouter();
  return (
    <div className="flex items-center justify-between border-b px-6 py-3" style={{ borderColor: "var(--color-border-tertiary)" }}>
      <div className="flex items-center gap-2.5">
        {back && (
          <button
            onClick={() => router.push("/anfitrion")}
            className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border"
            style={{ borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}
          >
            <IconArrowLeft size={16} />
          </button>
        )}
        <div>
          <div className="font-serif text-lg italic">{title}</div>
          {sub && (
            <div className="mt-0.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
              {sub}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2.5">
        {notif && (
          <button
            className="relative flex h-8 w-8 items-center justify-center rounded-lg border"
            style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
          >
            <IconBell size={16} />
            <span className="absolute right-1.5 top-1.5 h-[7px] w-[7px] rounded-full bg-red-500 ring-2 ring-white" />
          </button>
        )}
        {right}
      </div>
    </div>
  );
}
