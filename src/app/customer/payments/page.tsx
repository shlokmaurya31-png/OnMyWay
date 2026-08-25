import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PaymentStatusBadge } from "@/components/ui/status-badge";
import { formatDateTime, formatINR } from "@/lib/utils";
import { Wallet } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CustomerPaymentsPage() {
  const session = await requireRole("CUSTOMER");
  const payments = await prisma.payment.findMany({
    where: { customerId: session.user.customerId },
    orderBy: { createdAt: "desc" },
    include: { booking: { include: { service: true } } },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-ink-900">Payments</h1>
      <p className="mb-6 text-sm text-ink-500">Transaction history across all your bookings.</p>

      {payments.length === 0 ? (
        <EmptyState icon={Wallet} title="No payments yet" description="Payments will appear here after your first booking." />
      ) : (
        <div className="space-y-3">
          {payments.map((p) => (
            <Card key={p.id} className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-ink-900">{p.booking?.service.name ?? "Booking"}</p>
                <p className="text-sm text-ink-500">{formatDateTime(p.createdAt)}</p>
                <p className="text-xs text-ink-400">via {p.gateway.toLowerCase()} · {p.method?.toLowerCase() ?? "pending method"}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-ink-900">{formatINR(p.amount)}</p>
                <PaymentStatusBadge status={p.status} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
