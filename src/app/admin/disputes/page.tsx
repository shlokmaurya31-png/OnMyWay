import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

const tone = { OPEN: "warning", INVESTIGATING: "info", RESOLVED: "success", REJECTED: "neutral" } as const;

export default async function AdminDisputesPage() {
  const disputes = await prisma.dispute.findMany({
    orderBy: { createdAt: "desc" },
    include: { booking: { include: { service: true } }, raisedByCustomer: { include: { user: true } }, againstProvider: { include: { user: true } } },
  });

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">Disputes</h1>
      {disputes.length === 0 ? (
        <EmptyState icon={AlertTriangle} title="No open disputes" description="Booking disputes raised by customers or providers will appear here for investigation." />
      ) : (
        <div className="space-y-3">
          {disputes.map((d) => (
            <Card key={d.id} className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-ink-900">{d.booking.service.name}</p>
                  <p className="text-sm text-ink-500">
                    {d.raisedByCustomer?.user.name} vs {d.againstProvider?.user.name}
                  </p>
                  <p className="mt-2 text-sm text-ink-600">{d.description}</p>
                  <p className="mt-2 text-xs text-ink-400">{formatDateTime(d.createdAt)}</p>
                </div>
                <Badge tone={tone[d.status]}>{d.status}</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
