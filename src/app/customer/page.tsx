import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { Card, CardContent } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { BookingStatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime, formatINR } from "@/lib/utils";
import { CalendarCheck, Repeat, Search, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CustomerOverviewPage() {
  const session = await requireRole("CUSTOMER");
  const customerId = session.user.customerId!;

  const [customer, upcoming, activeSubscriptions, categories] = await Promise.all([
    prisma.customer.findUnique({ where: { id: customerId }, include: { user: true } }),
    prisma.booking.findMany({
      where: { customerId, status: { in: ["REQUESTED", "ACCEPTED", "IN_PROGRESS", "PENDING_CONFIRMATION"] } },
      orderBy: { scheduledAt: "asc" },
      take: 5,
      include: { service: true, provider: { include: { user: true } } },
    }),
    prisma.subscription.findMany({
      where: { customerId, status: "ACTIVE" },
      include: { recurringBooking: { include: { service: true } } },
    }),
    prisma.serviceCategory.findMany({ where: { isActive: true, parentId: null }, take: 6, orderBy: { sortOrder: "asc" } }),
  ]);

  const firstName = customer?.user.name.split(" ")[0] ?? "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-semibold tracking-tight text-ink-900">
        {greeting}, {firstName}
      </h1>

      <Card className="mt-5 flex items-center gap-3 p-4">
        <Search size={18} className="text-ink-400" />
        <Link href="/services" className="flex-1 text-sm text-ink-400">
          What do you need today?
        </Link>
        <ButtonLink href="/services" size="sm">
          Search
        </ButtonLink>
      </Card>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-ink-900">
              <CalendarCheck size={17} /> Upcoming
            </h2>
            <Link href="/customer/bookings" className="text-sm font-medium text-brand-600 hover:underline">
              View all
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No upcoming bookings"
              description="Book a service to see it here."
              action={
                <ButtonLink href="/services" size="sm">
                  Find a service
                </ButtonLink>
              }
            />
          ) : (
            <div className="space-y-3">
              {upcoming.map((b) => (
                <Card key={b.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-ink-900">{b.service.name}</p>
                      <p className="text-sm text-ink-500">
                        {b.provider?.businessName || b.provider?.user.name || "Awaiting provider"}
                      </p>
                      <p className="mt-1 text-sm text-ink-500">{formatDateTime(b.scheduledAt)}</p>
                    </div>
                    <BookingStatusBadge status={b.status} />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-ink-900">
              <Repeat size={17} /> Active services
            </h2>
            <Link href="/customer/subscriptions" className="text-sm font-medium text-brand-600 hover:underline">
              Manage
            </Link>
          </div>
          {activeSubscriptions.length === 0 ? (
            <EmptyState
              icon={Repeat}
              title="No active subscriptions"
              description="Turn a tutor, maid, or newspaper delivery into a recurring service."
            />
          ) : (
            <div className="space-y-3">
              {activeSubscriptions.map((s) => (
                <Card key={s.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-ink-900">{s.recurringBooking.service.name}</p>
                      <p className="text-sm text-ink-500 capitalize">
                        {s.recurringBooking.frequency.toLowerCase().replace("_", " ")}
                      </p>
                    </div>
                    <p className="font-semibold text-ink-900">
                      {formatINR(s.pricePerCycle)}
                      <span className="block text-right text-xs font-normal text-ink-400">
                        /{s.billingCycle.toLowerCase()}
                      </span>
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="mt-10">
        <h2 className="mb-3 font-semibold text-ink-900">Recommended for you</h2>
        <div className="flex flex-wrap gap-3">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/services?category=${c.slug}`}
              className="flex items-center gap-2 rounded-xl border border-ink-100 bg-white px-4 py-3 text-sm font-medium text-ink-700 hover:border-brand-300"
            >
              {c.name} <ArrowRight size={14} className="text-ink-300" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
