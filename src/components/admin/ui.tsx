"use client";

import type { ReactNode } from "react";

export function Toggle({ on, onChange, size = "md" }: { on: boolean; onChange: (next: boolean) => void; size?: "sm" | "md" | "lg" }) {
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
        style={{ width: dims.dot, height: dims.dot, top: (dims.h - dims.dot) / 2, left: on ? dims.w - dims.dot - 3 : 3 }}
      />
    </button>
  );
}

export function Card({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border bg-white p-4 ${className}`} style={{ borderColor: "var(--color-border-tertiary)" }}>
      {title && (
        <div className="mb-3 flex items-center justify-between">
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
    <div className="flex w-fit flex-wrap gap-0.5 rounded-lg p-1" style={{ background: "var(--color-background-secondary)" }}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className="whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs transition-colors"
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
  variant?: "default" | "primary" | "danger";
  className?: string;
  disabled?: boolean;
}) {
  const styles = {
    default: { background: "var(--color-background-primary)", color: "var(--color-text-primary)", border: "0.5px solid var(--color-border-secondary)" },
    primary: { background: "#C8870A", color: "#fff", border: "0.5px solid #C8870A" },
    danger: { background: "#FEF2F2", color: "#991B1B", border: "0.5px solid #FECACA" },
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

export function StatusDot({ tone }: { tone: "activo" | "moroso" | "suspension" | "trial" | "inactivo" }) {
  const colors = { activo: "#22C55E", moroso: "#EF4444", suspension: "#F59E0B", trial: "#8B5CF6", inactivo: "#9CA3AF" };
  return <span className="mr-1.5 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full" style={{ background: colors[tone] }} />;
}

export function PlanBadge({ plan }: { plan: string }) {
  const tones: Record<string, { background: string; color: string }> = {
    gratuito: { background: "#F0FDF4", color: "#166534" },
    basico: { background: "#F3F4F6", color: "#374151" },
    estandar: { background: "#DBEAFE", color: "#1E40AF" },
    pro: { background: "#FEF3C7", color: "#92400E" },
  };
  const labels: Record<string, string> = { gratuito: "Gratis", basico: "Básico", estandar: "Estándar", pro: "Pro" };
  return (
    <span className="inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium" style={tones[plan] ?? tones.basico}>
      {labels[plan] ?? plan}
    </span>
  );
}

export function Kpi({ label, value, delta, deltaTone = "up", sub }: { label: string; value: string; delta?: string; deltaTone?: "up" | "down" | "neutral"; sub?: string }) {
  const deltaColor = { up: "#166534", down: "#991B1B", neutral: "var(--color-text-secondary)" }[deltaTone];
  return (
    <div className="rounded-xl border bg-white p-3.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
      <div className="mb-1 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </div>
      <div className="text-xl font-medium leading-tight">{value}</div>
      {delta && (
        <div className="mt-1 text-[10px]" style={{ color: deltaColor }}>
          {delta}
        </div>
      )}
      {sub && (
        <div className="mt-1 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
          {sub}
        </div>
      )}
    </div>
  );
}

export function MiniBar({ label, value, pct, color }: { label: string; value: string; pct: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[76px] flex-shrink-0 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
        {label}
      </span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ background: "var(--color-background-secondary)" }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="w-9 flex-shrink-0 text-right text-[11px] font-medium">{value}</span>
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder ?? "Buscar..."}
      className="w-56 rounded-lg border px-2.5 py-1.5 text-xs outline-none"
      style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
    />
  );
}

export function Select<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="rounded-lg border px-2.5 py-1.5 text-xs outline-none"
      style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
