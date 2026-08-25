import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { BookingCard } from "@/components/booking/booking-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Briefcase } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProviderJobsPage() {
  const session = await requireRole("PROVIDER");
  const bookings = await prisma.booking.findMany({
    where: { providerId: session.user.providerId },
    orderBy: { scheduledAt: "desc" },
    include: { service: true, customer: { include: { user: true } }, address: true },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">Jobs</h1>

      {bookings.length === 0 ? (
        <EmptyState icon={Briefcase} title="No jobs yet" description="Accepted and requested jobs will show up here." />
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <BookingCard
              key={b.id}
              viewerRole="PROVIDER"
              booking={{
                id: b.id,
                bookingNumber: b.bookingNumber,
                status: b.status,
                scheduledAt: b.scheduledAt.toISOString(),
                serviceName: b.service.name,
                otherPartyName: b.customer.user.name,
                addressLine: `${b.address.line1}, ${b.address.locality}`,
                price: b.priceFinal ? Number(b.priceFinal) : b.priceQuoted ? Number(b.priceQuoted) : null,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
