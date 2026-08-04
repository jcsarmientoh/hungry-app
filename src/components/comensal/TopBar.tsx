"use client";

import { IconBell, IconMapPin, IconSearch } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function TopBar() {
  const router = useRouter();
  const [locale, setLocale] = useState<"ES" | "EN">("ES");

  return (
    <div
      className="border-b px-4 pb-2.5 pt-3.5"
      style={{
        background: "var(--color-background-primary)",
        borderColor: "var(--color-border-tertiary)",
      }}
    >
      <div className="mb-2.5 flex items-center justify-between">
        <span className="font-serif text-[22px] italic tracking-tight text-[#3B1A06]">
          hungry.
        </span>
        <div className="flex items-center gap-1.5">
          <div className="flex gap-1">
            {(["ES", "EN"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLocale(l)}
                className="rounded px-1.5 py-0.5 text-[10px]"
                style={
                  locale === l
                    ? { background: "#3B1A06", color: "#F5C842", border: "0.5px solid #3B1A06" }
                    : {
                        background: "var(--color-background-secondary)",
                        color: "var(--color-text-secondary)",
                        border: "0.5px solid var(--color-border-tertiary)",
                      }
                }
              >
                {l}
              </button>
            ))}
          </div>
          <button
            className="relative flex h-8 w-8 items-center justify-center rounded-[var(--border-radius-md)] border"
            style={{
              borderColor: "var(--color-border-tertiary)",
              background: "var(--color-background-secondary)",
            }}
            aria-label="Notificaciones"
          >
            <IconBell size={16} />
            <span className="absolute right-1 top-1 h-[7px] w-[7px] rounded-full bg-red-500 ring-2 ring-white" />
          </button>
          <button
            onClick={() => router.push("/perfil")}
            className="flex h-8 w-8 items-center justify-center rounded-[var(--border-radius-md)] border"
            style={{
              borderColor: "var(--color-border-tertiary)",
              background: "var(--color-background-secondary)",
            }}
            aria-label="Mi perfil"
          >
            <span className="text-sm">🧑</span>
          </button>
        </div>
      </div>
      <button
        onClick={() => router.push("/buscar")}
        className="flex w-full items-center gap-2 rounded-[var(--border-radius-lg)] border px-3 py-2.5 text-left"
        style={{
          background: "var(--color-background-secondary)",
          borderColor: "var(--color-border-tertiary)",
        }}
      >
        <IconSearch size={16} color="var(--color-text-secondary)" />
        <span className="flex-1 text-[13px]" style={{ color: "var(--color-text-secondary)" }}>
          ¿Qué se te antoja hoy?
        </span>
        <span className="flex items-center gap-0.5 whitespace-nowrap text-[11px] font-medium text-[#C8870A]">
          <IconMapPin size={12} /> Chapinero
        </span>
      </button>
    </div>
  );
}
