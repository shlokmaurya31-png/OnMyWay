import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Rating({
  value,
  count,
  size = 14,
  className,
}: {
  value: number;
  count?: number;
  size?: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm font-medium text-ink-800", className)}>
      <Star size={size} className="fill-marigold-500 text-marigold-500" />
      <span className="font-mono">{value.toFixed(1)}</span>
      {count !== undefined && <span className="font-mono font-normal text-ink-500">({count})</span>}
    </span>
  );
}
