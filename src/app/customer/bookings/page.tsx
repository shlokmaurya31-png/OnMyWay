import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { BookingCard } from "@/components/booking/booking-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { CalendarCheck, CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CustomerBookingsPage({
  searchParams,
}: {
  searchParams: { confirmed?: string };
}) {
  const session = await requireRole("CUSTOMER");
  const bookings = await prisma.booking.findMany({
    where: { customerId: session.user.customerId },
    orderBy: { scheduledAt: "desc" },
    include: { service: true, provider: { include: { user: true } }, address: true, review: true },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900">My bookings</h1>
        <ButtonLink href="/services" size="sm">
          Book a service
        </ButtonLink>
      </div>

      {searchParams.confirmed && (
        <div className="mb-6 flex items-center gap-2 rounded-xl bg-ledger-100 px-4 py-3 text-sm text-ledger-600">
          <CheckCircle2 size={16} />
          Booking {searchParams.confirmed} confirmed. The provider has been notified.
        </div>
      )}

      {bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings yet"
          description="Once you book a service, it'll show up here."
          action={<ButtonLink href="/services">Find a service</ButtonLink>}
        />
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <BookingCard
              key={b.id}
              viewerRole="CUSTOMER"
              booking={{
                id: b.id,
                bookingNumber: b.bookingNumber,
                status: b.status,
                scheduledAt: b.scheduledAt.toISOString(),
                serviceName: b.service.name,
                otherPartyName: b.provider ? b.provider.businessName || b.provider.user.name : "Awaiting provider",
                addressLine: `${b.address.line1}, ${b.address.locality}`,
                price: b.priceFinal ? Number(b.priceFinal) : b.priceQuoted ? Number(b.priceQuoted) : null,
                hasReview: !!b.review,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
