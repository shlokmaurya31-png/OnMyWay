import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";
import { BookingStatusBadge } from "@/components/ui/status-badge";
import { formatDateTime, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
    include: { customer: { include: { user: true } }, provider: { include: { user: true } }, service: true },
  });

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">Bookings ({bookings.length})</h1>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-400">
            <tr>
              <th className="px-5 py-3 font-medium">Reference</th>
              <th className="px-5 py-3 font-medium">Service</th>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Provider</th>
              <th className="px-5 py-3 font-medium">Scheduled</th>
              <th className="px-5 py-3 font-medium">Amount</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="px-5 py-3 text-ink-500">{b.bookingNumber}</td>
                <td className="px-5 py-3 font-medium text-ink-900">{b.service.name}</td>
                <td className="px-5 py-3 text-ink-500">{b.customer.user.name}</td>
                <td className="px-5 py-3 text-ink-500">{b.provider?.user.name ?? "—"}</td>
                <td className="px-5 py-3 text-ink-500">{formatDateTime(b.scheduledAt)}</td>
                <td className="px-5 py-3">{b.priceFinal ? formatINR(b.priceFinal) : b.priceQuoted ? formatINR(b.priceQuoted) : "—"}</td>
                <td className="px-5 py-3">
                  <BookingStatusBadge status={b.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
