import Link from "next/link";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Wrench } from "lucide-react";

export interface CategoryCardData {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  serviceCount: number;
}

function resolveIcon(name: string | null): LucideIcon {
  if (!name) return Wrench;
  const Icon = (Icons as unknown as Record<string, LucideIcon>)[name];
  return Icon ?? Wrench;
}

export function CategoryGrid({ categories }: { categories: CategoryCardData[] }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden border border-paper-rule bg-paper-rule sm:grid-cols-3 lg:grid-cols-4">
      {categories.map((cat, i) => {
        const Icon = resolveIcon(cat.icon);
        return (
          <Link
            key={cat.id}
            href={`/services?category=${cat.slug}`}
            className="group relative flex items-center gap-3.5 bg-paper-50 p-4 transition-colors hover:bg-brand-950 sm:p-5"
          >
            <span className="font-mono text-[11px] text-ink-300 group-hover:text-white/40">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-paper-rule text-brand-600 group-hover:border-white/20 group-hover:text-marigold-400">
              <Icon size={17} />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-base font-medium text-ink-900 group-hover:text-white">
                {cat.name}
              </p>
              <p className="font-mono text-[11px] text-ink-400 group-hover:text-white/50">
                {cat.serviceCount} services
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
