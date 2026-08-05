"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  IconLayoutDashboard,
  IconBuildingStore,
  IconUsers,
  IconStar,
  IconPhoto,
  IconTag,
  IconChartBar,
  IconMap,
  IconSettings,
  IconActivity,
  IconLogout,
} from "@tabler/icons-react";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  {
    section: "Principal",
    items: [
      { href: "/admin", label: "Dashboard", icon: IconLayoutDashboard },
      { href: "/admin/anfitriones", label: "Anfitriones", icon: IconBuildingStore },
      { href: "/admin/comensales", label: "Comensales", icon: IconUsers },
      { href: "/admin/evaluaciones", label: "Evaluaciones", icon: IconStar },
    ],
  },
  {
    section: "Operación",
    items: [
      { href: "/admin/contenido", label: "Contenido", icon: IconPhoto },
      { href: "/admin/planes", label: "Planes y precios", icon: IconTag },
      { href: "/admin/finanzas", label: "Finanzas", icon: IconChartBar },
      { href: "/admin/comportamiento", label: "Comportamiento", icon: IconActivity },
    ],
  },
  {
    section: "Expansión",
    items: [
      { href: "/admin/zonas", label: "Zonas", icon: IconMap },
      { href: "/admin/configuracion", label: "Configuración", icon: IconSettings },
    ],
  },
];

export function Sidebar({ nombre }: { nombre: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function cerrarSesion() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="flex flex-col" style={{ background: "#3B1A06" }}>
      <div className="px-4 pb-3.5 pt-4" style={{ borderBottom: "0.5px solid rgba(255,255,255,.1)" }}>
        <div className="text-[15px] font-medium tracking-tight" style={{ color: "#F5C842" }}>
          hungry.
        </div>
        <div className="mt-0.5 text-[10px]" style={{ color: "rgba(255,255,255,.45)" }}>
          Panel Servidor
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-1">
        {NAV.map((group) => (
          <div key={group.section}>
            <div className="px-4 pb-1 pt-2.5 text-[10px] uppercase tracking-wide" style={{ color: "rgba(255,255,255,.3)" }}>
              {group.section}
            </div>
            {group.items.map((item) => {
              const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2 px-4 py-2 text-xs transition-colors"
                  style={{
                    color: active ? "#F5C842" : "rgba(255,255,255,.6)",
                    borderLeft: active ? "2px solid #F5C842" : "2px solid transparent",
                    background: active ? "rgba(245,200,66,.08)" : "transparent",
                  }}
                >
                  <Icon size={15} className="opacity-80" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-4" style={{ borderTop: "0.5px solid rgba(255,255,255,.1)" }}>
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-medium text-white" style={{ background: "#C8870A" }}>
            {nombre.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="text-[11px] font-medium" style={{ color: "rgba(255,255,255,.85)" }}>
              {nombre}
            </div>
            <div className="text-[10px]" style={{ color: "rgba(255,255,255,.35)" }}>
              Servidor
            </div>
          </div>
          <button onClick={cerrarSesion} className="flex-shrink-0" style={{ color: "rgba(255,255,255,.4)" }} title="Cerrar sesión">
            <IconLogout size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
