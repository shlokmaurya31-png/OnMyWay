import { Rocket } from "lucide-react";
import { Card } from "@/components/ui/card";

/**
 * Used on Phase-2/3 roadmap screens (chat, payouts UI, coupons, disputes, AI
 * search) so the dashboard is honest about what's wired up vs. what's
 * architecturally ready but not yet built — see README "What remains".
 */
export function PhaseNotice({ title, description }: { title: string; description: string }) {
  return (
    <Card className="flex items-start gap-4 border-dashed p-6">
      <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600">
        <Rocket size={18} />
      </div>
      <div>
        <p className="font-medium text-ink-900">{title}</p>
        <p className="mt-1 text-sm text-ink-500">{description}</p>
      </div>
    </Card>
  );
}
