"use client";

import type { ReactNode } from "react";

export function Toggle({
  on,
  onChange,
  size = "md",
}: {
  on: boolean;
  onChange: (next: boolean) => void;
  size?: "sm" | "md" | "lg";
}) {
  const dims = {
    sm: { w: 28, h: 16, dot: 10 },
    md: { w: 32, h: 18, dot: 12 },
    lg: { w: 36, h: 20, dot: 14 },
  }[size];

  return (
    <button
      onClick={() => onChange(!on)}
      className="relative flex-shrink-0 rounded-full transition-colors"
      style={{ width: dims.w, height: dims.h, background: on ? "#22C55E" : "#D1D5DB" }}
      aria-pressed={on}
    >
      <span
        className="absolute rounded-full bg-white transition-all"
        style={{
          width: dims.dot,
          height: dims.dot,
          top: (dims.h - dims.dot) / 2,
          left: on ? dims.w - dims.dot - 3 : 3,
        }}
      />
    </button>
  );
}

export function Card({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border bg-white p-4 ${className}`} style={{ borderColor: "var(--color-border-tertiary)" }}>
      {title && (
        <div className="mb-3.5 flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
            {title}
          </span>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function HorizTabs<T extends string>({ tabs, active, onChange }: { tabs: { id: T; label: string }[]; active: T; onChange: (id: T) => void }) {
  return (
    <div className="flex w-fit gap-0.5 rounded-lg p-1" style={{ background: "var(--color-background-secondary)" }}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className="whitespace-nowrap rounded-md px-4 py-1.5 text-xs transition-colors"
          style={
            active === t.id
              ? { background: "var(--color-background-primary)", fontWeight: 500, boxShadow: "0 1px 3px rgba(0,0,0,.08)" }
              : { color: "var(--color-text-secondary)" }
          }
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Btn({
  children,
  onClick,
  variant = "default",
  className = "",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "default" | "primary" | "ai";
  className?: string;
  disabled?: boolean;
}) {
  const styles = {
    default: { background: "var(--color-background-primary)", color: "var(--color-text-primary)", border: "0.5px solid var(--color-border-secondary)" },
    primary: { background: "#C8870A", color: "#fff", border: "0.5px solid #C8870A" },
    ai: { background: "#5D2E0C", color: "#fff", border: "0.5px solid #5D2E0C" },
  }[variant];

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs transition-opacity hover:opacity-85 disabled:opacity-40 ${className}`}
      style={styles}
    >
      {children}
    </button>
  );
}

export function StatusBadge({ children, tone }: { children: ReactNode; tone: "verde" | "azul" | "gris" | "ambar" }) {
  const tones = {
    verde: { background: "#F0FDF4", color: "#166534" },
    azul: { background: "#EFF6FF", color: "#1E40AF" },
    gris: { background: "#F3F4F6", color: "#6B7280" },
    ambar: { background: "#FFF7ED", color: "#92400E" },
  }[tone];
  return (
    <span className="whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium" style={tones}>
      {children}
    </span>
  );
}
