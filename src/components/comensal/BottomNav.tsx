"use client";

import { IconHeart, IconHome2, IconSearch, IconUser } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const ITEMS = [
  { href: "/", label: "Inicio", icon: IconHome2 },
  { href: "/buscar", label: "Buscar", icon: IconSearch },
  { href: "/favoritos", label: "Favoritos", icon: IconHeart },
  { href: "/perfil", label: "Mi perfil", icon: IconUser },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="flex flex-shrink-0 justify-around border-t py-2 pb-3"
      style={{
        background: "var(--color-background-primary)",
        borderColor: "var(--color-border-tertiary)",
      }}
    >
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className="flex flex-col items-center gap-0.5 px-3"
          >
            <Icon
              size={20}
              color={active ? "#C8870A" : "var(--color-text-secondary)"}
            />
            <span
              className={clsx(
                "text-[9px]",
                active ? "font-medium text-[#C8870A]" : "",
              )}
              style={!active ? { color: "var(--color-text-secondary)" } : undefined}
            >
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
