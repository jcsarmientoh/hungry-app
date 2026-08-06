"use client";

import {
  IconSettings,
  IconHeart,
  IconHistory,
  IconSparkles,
  IconStar,
  IconUser,
  IconCreditCard,
  IconBell,
  IconShield,
  IconHelp,
  IconLogout,
  IconChevronRight,
  IconLockOpen,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const STREAK = [
  { label: "Sem 1", state: "done" as const },
  { label: "Sem 2", state: "done" as const },
  { label: "Sem 3", state: "current" as const },
  { label: "Sem 4", state: "pending" as const },
];

const STREAK_STYLES: Record<string, string> = {
  done: "bg-green-500 text-white",
  current: "bg-[#C8870A] text-white ring-2 ring-[#C8870A]/30",
  pending: "border-[1.5px] border-dashed border-[var(--color-border-tertiary)] bg-[var(--color-background-secondary)] text-[var(--color-text-secondary)]",
};

export interface ComensalPerfil {
  email: string;
  nombre: string;
  premium: boolean;
}

export function PerfilContent({ comensal, premiumPrecioMensual }: { comensal: ComensalPerfil | null; premiumPrecioMensual: number }) {
  const router = useRouter();

  async function cerrarSesion() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (!comensal) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <span className="text-3xl">🧑</span>
        <p className="text-sm font-medium">Aún no has iniciado sesión</p>
        <p className="max-w-[240px] text-xs" style={{ color: "var(--color-text-secondary)" }}>
          Puedes navegar libremente sin cuenta. Para pagar, guardar favoritos y ver tu racha, necesitas iniciar sesión.
        </p>
        <div className="mt-2 flex w-full max-w-[260px] flex-col gap-2">
          <Link href="/login?next=/perfil" className="rounded-[var(--border-radius-lg)] bg-[#C8870A] py-2.5 text-center text-sm font-medium text-white">
            Iniciar sesión
          </Link>
          <Link
            href="/registro?next=/perfil"
            className="rounded-[var(--border-radius-lg)] border py-2.5 text-center text-sm font-medium"
            style={{ borderColor: "var(--color-border-tertiary)" }}
          >
            Crear cuenta gratis
          </Link>
        </div>
      </div>
    );
  }

  const iniciales = comensal.nombre
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex flex-col">
      <div className="flex-shrink-0 px-4 pb-4 pt-5" style={{ background: "linear-gradient(135deg,#1C0A00,#5D2E0C)" }}>
        <div className="mb-3.5 flex items-start justify-between">
          <span className="text-base font-medium italic text-[#F5C842]">Mi perfil</span>
          <button className="flex h-[30px] w-[30px] items-center justify-center rounded-[var(--border-radius-md)] bg-white/10 text-white/70">
            <IconSettings size={16} />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full border-2 border-white/20 text-lg font-medium text-[#1C0A00]"
            style={{ background: "linear-gradient(135deg,#C8870A,#F5C842)" }}
          >
            {iniciales || "🙂"}
          </div>
          <div className="flex-1">
            <div className="text-base font-medium text-white">{comensal.nombre}</div>
            <div className="mt-0.5 text-[11px] text-white/50">{comensal.email}</div>
            <span
              className="mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium"
              style={
                comensal.premium
                  ? { background: "rgba(245,200,66,.2)", color: "#F5C842", border: "0.5px solid #F5C842" }
                  : { background: "rgba(255,255,255,.1)", color: "rgba(255,255,255,.7)", border: "0.5px solid rgba(255,255,255,.2)" }
              }
            >
              <IconUser size={11} />
              {comensal.premium ? "💎 Premium · Activo" : "Plan Gratuito · Mejorar ↗"}
            </span>
          </div>
        </div>
      </div>

      <div className="border-b bg-[var(--color-background-primary)] px-4 py-3.5" style={{ borderColor: "var(--color-border-tertiary)" }}>
        <div className="mb-2.5 text-[11px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
          🔥 Mi racha — Comensal Activo
        </div>
        <div className="mb-2 flex gap-2">
          {STREAK.map((s) => (
            <div key={s.label} className="flex flex-1 flex-col items-center gap-1">
              <div className={`flex aspect-square w-full items-center justify-center rounded-[var(--border-radius-md)] text-sm font-medium ${STREAK_STYLES[s.state]}`}>
                {s.state === "done" ? "✓" : s.label.replace("Sem ", "")}
              </div>
              <span className="text-[9px]" style={{ color: "var(--color-text-secondary)" }}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#C8870A]">Semana 3 de 4 — ¡Una más!</span>
          <span className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
            Premio: mes Premium GRATIS 🎁
          </span>
        </div>
      </div>

      <div
        className="grid grid-cols-3 gap-px border-b"
        style={{ background: "var(--color-border-tertiary)", borderColor: "var(--color-border-tertiary)" }}
      >
        {[
          { val: "47", label: "Compras" },
          { val: "$187k", label: "Ahorrado" },
          { val: "12", label: "Favoritos" },
        ].map((s) => (
          <div key={s.label} className="bg-[var(--color-background-primary)] px-2 py-3 text-center">
            <div className="text-xl font-medium italic text-[#C8870A]">{s.val}</div>
            <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {!comensal.premium && (
        <div className="m-4 rounded-[var(--border-radius-lg)] border border-[#FCD34D] p-3.5" style={{ background: "linear-gradient(135deg,#FFFBEB,#FFF3CD)" }}>
          <div className="mb-1.5 text-[13px] font-medium italic text-[#78350F]">Desbloquea Premium ✦</div>
          <div className="mb-2.5 flex flex-col gap-1">
            {[
              "Promos exclusivas ilimitadas",
              "Afinidad — recomendaciones con IA",
              "2% descuento adicional en cada compra",
              "Alertas anticipadas de promos",
            ].map((f) => (
              <div key={f} className="flex items-center gap-1.5 text-[11px] text-[#78350F]">
                <IconLockOpen size={13} color="#C8870A" /> {f}
              </div>
            ))}
          </div>
          <button className="w-full rounded-[var(--border-radius-md)] bg-[#C8870A] py-2.5 text-[13px] font-medium text-white">
            Activar Premium por ${premiumPrecioMensual.toLocaleString("es-CO")}/mes →
          </button>
        </div>
      )}

      <Section title="Mis cosas">
        <ListItem href="/favoritos?tab=favoritos" icon={<IconHeart size={16} color="#C8870A" />} bg="#FEF3C7" title="Favoritos" sub="12 establecimientos guardados" />
        <ListItem href="/favoritos?tab=historial" icon={<IconHistory size={16} color="#1D4ED8" />} bg="#EFF6FF" title="Historial de compras" sub="47 compras realizadas" />
        <ListItem href="/favoritos?tab=afinidad" icon={<IconSparkles size={16} color="#C8870A" />} bg="#FFFBEB" title="Afinidad" sub="Recomendaciones personalizadas con IA" badge="Premium" />
        <ListItem href="/evaluaciones" icon={<IconStar size={16} color="#166534" />} bg="#F0FDF4" title="Mis evaluaciones" sub="32 reseñas publicadas" />
      </Section>

      <Section title="Cuenta">
        <ListItem icon={<IconUser size={16} color="var(--color-text-secondary)" />} bg="var(--color-background-secondary)" title="Datos personales" sub="Nombre, email, teléfono" />
        <ListItem icon={<IconCreditCard size={16} color="var(--color-text-secondary)" />} bg="var(--color-background-secondary)" title="Métodos de pago" sub="Nequi, Visa ···· 4521" />
        <ListItem icon={<IconBell size={16} color="var(--color-text-secondary)" />} bg="var(--color-background-secondary)" title="Notificaciones" sub="Promos, alertas, racha" badge="3 nuevas" badgeVariant="new" />
        <ListItem icon={<IconShield size={16} color="var(--color-text-secondary)" />} bg="var(--color-background-secondary)" title="Privacidad y seguridad" sub="Contraseña, datos, permisos" />
        <ListItem icon={<IconHelp size={16} color="var(--color-text-secondary)" />} bg="var(--color-background-secondary)" title="Ayuda y soporte" sub="WhatsApp · Centro de ayuda" />
        <ListItem icon={<IconLogout size={16} color="#EF4444" />} bg="#FEF2F2" title="Cerrar sesión" titleColor="#EF4444" onClick={cerrarSesion} />
      </Section>

      <div className="h-4" />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-2.5 border-b bg-[var(--color-background-primary)] first:mt-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
      <div className="px-4 pb-1.5 pt-3 text-[11px] font-medium uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function ListItem({
  href,
  icon,
  bg,
  title,
  titleColor,
  sub,
  badge,
  badgeVariant = "premium",
  onClick,
}: {
  href?: string;
  icon: React.ReactNode;
  bg: string;
  title: string;
  titleColor?: string;
  sub?: string;
  badge?: string;
  badgeVariant?: "premium" | "new";
  onClick?: () => void;
}) {
  const content = (
    <div
      className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0"
      style={{ borderColor: "var(--color-border-tertiary)" }}
    >
      <div className="flex h-[34px] w-[34px] flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)]" style={{ background: bg }}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-[13px] font-medium" style={titleColor ? { color: titleColor } : undefined}>
          {title}
        </div>
        {sub && (
          <div className="mt-0.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
            {sub}
          </div>
        )}
      </div>
      <div className="flex items-center gap-1" style={{ color: "var(--color-text-secondary)" }}>
        {badge && (
          <span
            className="rounded-full px-1.5 py-0.5 text-[10px] font-medium"
            style={badgeVariant === "premium" ? { background: "#FEF3C7", color: "#92400E" } : { background: "#EFF6FF", color: "#1E40AF" }}
          >
            {badge}
          </span>
        )}
        <IconChevronRight size={16} />
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button onClick={onClick} className="block w-full text-left">
        {content}
      </button>
    );
  }
  return href ? <Link href={href}>{content}</Link> : <div>{content}</div>;
}
