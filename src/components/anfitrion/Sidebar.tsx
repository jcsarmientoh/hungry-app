"use client";

import {
  IconLayoutDashboard,
  IconBuildingStore,
  IconSalad,
  IconTag,
  IconBolt,
  IconChartBar,
  IconActivity,
  IconCreditCard,
  IconSettings,
  IconLogout,
} from "@tabler/icons-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toggleAbierto } from "@/lib/queries-anfitrion-client";
import type { MiEstablecimiento } from "@/lib/queries-anfitrion";
import { Toggle } from "./ui";

const NAV_PRINCIPAL = [
  { href: "/anfitrion", label: "Dashboard", icon: IconLayoutDashboard },
  { href: "/anfitrion/negocio", label: "Mi negocio", icon: IconBuildingStore },
  { href: "/anfitrion/menu", label: "Mi menú", icon: IconSalad },
  { href: "/anfitrion/promociones", label: "Mis promociones", icon: IconTag },
  { href: "/anfitrion/operacion", label: "Operación hoy", icon: IconBolt },
];

export function Sidebar({ establecimiento }: { establecimiento: MiEstablecimiento }) {
  const pathname = usePathname();
  const router = useRouter();
  const [abierto, setAbierto] = useState(establecimiento.abiertoAhora);
  const [lang, setLang] = useState<"ES" | "EN">("ES");

  const iniciales = establecimiento.nombre
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function onToggleAbierto(next: boolean) {
    setAbierto(next);
    await toggleAbierto(establecimiento.id, next);
  }

  async function cerrarSesion() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/anfitrion/login");
    router.refresh();
  }

  return (
    <aside className="flex flex-col" style={{ background: "#1C0A00" }}>
      <div className="border-b px-[18px] py-4" style={{ borderColor: "rgba(255,255,255,.08)" }}>
        <div className="font-serif text-[22px] italic tracking-tight text-[#F5C842]">hungry.</div>
        <div className="mt-0.5 text-[10px] uppercase tracking-wider text-white/35">Panel anfitrión</div>
      </div>

      <div className="flex items-center gap-2.5 border-b px-[18px] py-4" style={{ borderColor: "rgba(255,255,255,.08)" }}>
        <div
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-medium text-[#1C0A00]"
          style={{ background: "linear-gradient(135deg,#C8870A,#F5C842)" }}
        >
          {iniciales || "🏪"}
        </div>
        <div className="min-w-0">
          <div className="truncate text-xs font-medium text-white/90">{establecimiento.nombre}</div>
          <div className="mt-0.5 text-[10px] text-[#F5C842]">Plan {establecimiento.planNombre} ✦</div>
        </div>
      </div>

      <div
        className="mx-[18px] my-4 flex cursor-pointer items-center justify-between rounded-lg px-3.5 py-2.5"
        onClick={() => onToggleAbierto(!abierto)}
        style={
          abierto
            ? { background: "rgba(34,197,94,.15)", border: "0.5px solid rgba(34,197,94,.3)" }
            : { background: "rgba(239,68,68,.1)", border: "0.5px solid rgba(239,68,68,.2)" }
        }
      >
        <span className="text-[11px] font-medium" style={{ color: abierto ? "#4ADE80" : "#F87171" }}>
          {abierto ? "Abierto ahora" : "Cerrado"}
        </span>
        <Toggle on={abierto} onChange={onToggleAbierto} />
      </div>

      <nav className="pb-1 pt-3">
        <div className="px-[18px] pb-1.5 text-[9px] uppercase tracking-[1.5px] text-white/25">Principal</div>
        {NAV_PRINCIPAL.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 border-l-2 px-[18px] py-2 text-xs transition-colors"
              style={
                active
                  ? { color: "#F5C842", borderColor: "#F5C842", background: "rgba(245,200,66,.06)" }
                  : { color: "rgba(255,255,255,.55)", borderColor: "transparent" }
              }
            >
              <item.icon size={16} style={{ opacity: 0.7 }} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <nav className="pb-1 pt-3">
        <div className="px-[18px] pb-1.5 text-[9px] uppercase tracking-[1.5px] text-white/25">Estadísticas</div>
        <Link
          href="/anfitrion/visibilidad"
          className="flex items-center gap-2.5 border-l-2 px-[18px] py-2 text-xs transition-colors"
          style={
            pathname === "/anfitrion/visibilidad"
              ? { color: "#F5C842", borderColor: "#F5C842", background: "rgba(245,200,66,.06)" }
              : { color: "rgba(255,255,255,.55)", borderColor: "transparent" }
          }
        >
          <IconChartBar size={16} style={{ opacity: 0.7 }} />
          Mi visibilidad
        </Link>
        <div className="flex cursor-default items-center gap-2.5 border-l-2 border-transparent px-[18px] py-2 text-xs opacity-40" style={{ color: "rgba(255,255,255,.55)" }}>
          <IconActivity size={16} style={{ opacity: 0.7 }} />
          Analytics
          <span className="ml-1 rounded px-1 py-0.5 text-[9px]" style={{ background: "#FEF3C7", color: "#92400E" }}>
            Pro
          </span>
        </div>
      </nav>

      <nav className="pb-1 pt-3">
        <div className="px-[18px] pb-1.5 text-[9px] uppercase tracking-[1.5px] text-white/25">Cuenta</div>
        <Link
          href="/anfitrion/suscripcion"
          className="flex items-center gap-2.5 border-l-2 px-[18px] py-2 text-xs transition-colors"
          style={
            pathname === "/anfitrion/suscripcion"
              ? { color: "#F5C842", borderColor: "#F5C842", background: "rgba(245,200,66,.06)" }
              : { color: "rgba(255,255,255,.55)", borderColor: "transparent" }
          }
        >
          <IconCreditCard size={16} style={{ opacity: 0.7 }} />
          Mi suscripción
        </Link>
        <div className="flex items-center gap-2.5 border-l-2 border-transparent px-[18px] py-2 text-xs" style={{ color: "rgba(255,255,255,.55)" }}>
          <IconSettings size={16} style={{ opacity: 0.7 }} />
          Configuración
        </div>
        <button onClick={cerrarSesion} className="flex w-full items-center gap-2.5 border-l-2 border-transparent px-[18px] py-2 text-xs" style={{ color: "rgba(255,255,255,.55)" }}>
          <IconLogout size={16} style={{ opacity: 0.7 }} />
          Cerrar sesión
        </button>
      </nav>

      <div className="mt-auto border-t px-[18px] py-3.5" style={{ borderColor: "rgba(255,255,255,.08)" }}>
        <div className="mb-1.5 text-[10px] tracking-wide text-white/30">Idioma / Language</div>
        <div className="flex gap-1.5">
          {(["ES", "EN"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className="rounded px-2 py-0.5 text-[10px]"
              style={
                lang === l
                  ? { background: "rgba(245,200,66,.15)", border: "0.5px solid #F5C842", color: "#F5C842" }
                  : { border: "0.5px solid rgba(255,255,255,.15)", color: "rgba(255,255,255,.4)" }
              }
            >
              {l}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
