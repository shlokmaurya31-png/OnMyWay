import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  className,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  trend?: { value: string; positive?: boolean };
  className?: string;
}) {
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-ink-500">{label}</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tracking-tight text-ink-900">{value}</p>
          {trend && (
            <p className={cn("mt-1 text-xs font-medium", trend.positive ? "text-ledger-600" : "text-ink-500")}>
              {trend.value}
            </p>
          )}
        </div>
        {Icon && (
          <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600">
            <Icon size={18} />
          </div>
        )}
      </div>
    </Card>
  );
}
