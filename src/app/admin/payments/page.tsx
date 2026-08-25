import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";
import { PaymentStatusBadge } from "@/components/ui/status-badge";
import { formatDateTime, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
    include: { customer: { include: { user: true } }, booking: { include: { service: true } } },
  });

  const totals = payments.reduce(
    (acc, p) => {
      if (p.status === "SUCCESS") acc.success += Number(p.amount);
      if (p.status === "FAILED") acc.failed += 1;
      if (p.status === "PENDING") acc.pending += 1;
      return acc;
    },
    { success: 0, failed: 0, pending: 0 }
  );

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">Payments</h1>

      <div className="mb-6 grid grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-ink-500">Successful volume</p>
          <p className="mt-1 text-xl font-semibold text-ink-900">{formatINR(totals.success)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-ink-500">Pending</p>
          <p className="mt-1 text-xl font-semibold text-ink-900">{totals.pending}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-ink-500">Failed</p>
          <p className="mt-1 text-xl font-semibold text-ink-900">{totals.failed}</p>
        </Card>
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-400">
            <tr>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Service</th>
              <th className="px-5 py-3 font-medium">Date</th>
              <th className="px-5 py-3 font-medium">Amount</th>
              <th className="px-5 py-3 font-medium">Gateway</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-3 text-ink-900">{p.customer.user.name}</td>
                <td className="px-5 py-3 text-ink-500">{p.booking?.service.name ?? "—"}</td>
                <td className="px-5 py-3 text-ink-500">{formatDateTime(p.createdAt)}</td>
                <td className="px-5 py-3 font-medium">{formatINR(p.amount)}</td>
                <td className="px-5 py-3 text-ink-500">{p.gateway}</td>
                <td className="px-5 py-3">
                  <PaymentStatusBadge status={p.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
