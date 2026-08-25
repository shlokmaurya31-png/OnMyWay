"use client";

import { useState, useRef, useEffect } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react";

export function UserMenu({ name, dashboardHref }: { name: string; dashboardHref: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-[3px] border border-ink-200 py-1.5 pl-3 pr-2 text-sm font-medium text-ink-800 hover:bg-paper-200"
      >
        {name.split(" ")[0]}
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-[3px] border border-ink-900/15 bg-paper-50 py-1 shadow-pop">
          <Link
            href={dashboardHref}
            className="flex items-center gap-2 px-3.5 py-2 text-sm text-ink-700 hover:bg-paper-200"
          >
            <LayoutDashboard size={15} /> Dashboard
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-sm text-brick-600 hover:bg-brick-100"
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
