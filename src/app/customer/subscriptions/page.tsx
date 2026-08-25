import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { PhaseNotice } from "@/components/ui/phase-notice";
import { formatINR, formatShortDate } from "@/lib/utils";
import { Repeat } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SubscriptionsPage() {
  const session = await requireRole("CUSTOMER");
  const subscriptions = await prisma.subscription.findMany({
    where: { customerId: session.user.customerId },
    orderBy: { createdAt: "desc" },
    include: { recurringBooking: { include: { service: true, provider: { include: { user: true } } } } },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-ink-900">Active services</h1>
      <p className="mb-6 text-sm text-ink-500">Recurring services like tutors, maids, and daily deliveries.</p>

      {subscriptions.length === 0 ? (
        <EmptyState
          icon={Repeat}
          title="No active subscriptions"
          description="Book a recurring service (tutor, maid, newspaper) to see it managed here."
        />
      ) : (
        <div className="space-y-3">
          {subscriptions.map((s) => (
            <Card key={s.id} className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-ink-900">{s.recurringBooking.service.name}</p>
                  <p className="text-sm text-ink-500">
                    {s.recurringBooking.provider?.businessName || s.recurringBooking.provider?.user.name}
                  </p>
                  <p className="mt-1 text-sm capitalize text-ink-500">
                    {s.recurringBooking.frequency.toLowerCase().replace("_", " ")} · since{" "}
                    {formatShortDate(s.recurringBooking.startDate)}
                  </p>
                </div>
                <div className="text-right">
                  <Badge tone={s.status === "ACTIVE" ? "success" : "neutral"}>{s.status}</Badge>
                  <p className="mt-1.5 font-semibold text-ink-900">
                    {formatINR(s.pricePerCycle)}
                    <span className="text-xs font-normal text-ink-400">/{s.billingCycle.toLowerCase()}</span>
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-6">
        <PhaseNotice
          title="Self-serve subscription management — coming in Phase 2"
          description="Pausing, changing frequency, and swapping providers on an active subscription from this screen is on the roadmap. Today, subscriptions are created by admins/providers and billed on the cycle shown above; the RecurringBooking + Subscription tables are already wired for it."
        />
      </div>
    </div>
  );
}
