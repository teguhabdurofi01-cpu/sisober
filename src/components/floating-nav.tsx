"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ClipboardCheck,
  Database,
  FileUp,
  LayoutDashboard,
  Settings,
  UserRound,
  Users,
  Menu,
} from "lucide-react";

const items = [
  ["/dashboard", "Beranda", LayoutDashboard],
  ["/findings", "Temuan", ClipboardCheck],
  ["/verification", "Verifikasi", Database],
  ["/notifications", "Notifikasi", Bell],
  ["/settings", "Profil", UserRound],
  ["/admin/users", "Pengguna", Users],
  ["/admin/data-transfer", "Import / Export", FileUp],
  ["/admin/master-data", "Kelola", Settings],
] as const;

export function FloatingNav({ role }: { role: string }) {
  const pathname = usePathname();

  const visible = items.filter(([href]) => {
    if (href.startsWith("/admin/")) {
      return role === "SUPER_ADMIN";
    }

    if (href === "/verification") {
      return ["VERIFIER", "SUPER_ADMIN"].includes(role);
    }

    return true;
  });

  const active = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname.startsWith(href);

  const mobilePrimary = visible.filter(([href]) =>
    ["/dashboard", "/findings", "/verification", "/notifications"].includes(href),
  ).slice(0, 4);

  return (
    <>
      <nav
        aria-label="Navigasi utama"
        className="floating-nav hidden lg:flex"
      >
        {visible.map(([href, label, Icon]) => {
          const isActive = active(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              aria-label={label}
              title={label}
              className={isActive ? "is-active" : ""}
            >
              <Icon size={15} strokeWidth={2.4} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

     <nav
        aria-label="Navigasi seluler"
        className="mobile-dock lg:hidden"
      >
        {mobilePrimary.map(([href, label, Icon]) => {
          const isActive = active(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={isActive ? "is-active" : ""}
            >
              <Icon
                size={18}
                strokeWidth={isActive ? 2.5 : 2.3}
              />

              <span>{label}</span>
            </Link>
          );
        })}
        <details className="mobile-more">
          <summary><Menu size={18}/><span>Lainnya</span></summary>
          <div className="mobile-more-menu">
            {visible.filter(([href]) => !mobilePrimary.some(([primary]) => primary === href)).map(([href,label,Icon]) => (
              <Link key={href} href={href} className={active(href) ? "is-active" : ""}>
                <Icon size={18}/><span>{label}</span>
              </Link>
            ))}
          </div>
        </details>
      </nav>
    </>
  );
}
