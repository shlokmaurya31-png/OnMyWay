"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LogOut, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";

export interface NavItem {
  label: string;
  href: string;
  // A rendered icon element, not a component reference — component
  // references (functions) can't cross the server->client prop boundary.
  icon: ReactNode;
}

export function DashboardShell({
  navItems,
  portalLabel,
  userName,
  userAvatar,
  children,
}: {
  navItems: NavItem[];
  portalLabel: string;
  userName: string;
  userAvatar?: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const Sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-[3px] bg-brand-600 font-display text-sm italic text-white">
            O
          </span>
          <div>
            <p className="font-display text-sm font-medium leading-none text-ink-900">OnMyWay</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-ink-400">{portalLabel}</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href + "/"));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 border-l-2 px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "border-brand-600 bg-brand-50 text-brand-700"
                  : "border-transparent text-ink-600 hover:border-paper-rule hover:bg-paper-200 hover:text-ink-900"
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-paper-rule p-3">
        <div className="flex items-center gap-2.5 rounded-[3px] px-2 py-2">
          <Avatar name={userName} src={userAvatar} size={34} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink-900">{userName}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            title="Sign out"
            className="rounded-[3px] p-1.5 text-ink-400 hover:bg-brick-100 hover:text-brick-600"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-paper-100">
      <aside className="hidden w-64 shrink-0 border-r border-paper-rule bg-paper-50 lg:block">{Sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/30" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-paper-50 shadow-pop">{Sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center gap-3 border-b border-paper-rule bg-paper-50 px-4 lg:hidden">
          <button onClick={() => setMobileOpen((o) => !o)} className="rounded-[3px] p-1.5 hover:bg-paper-200">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="font-display text-sm font-medium text-ink-900">{portalLabel}</span>
        </div>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
