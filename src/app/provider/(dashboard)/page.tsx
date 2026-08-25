import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { getProviderKpis } from "@/lib/provider-metrics";
import { StatCard } from "@/components/ui/stat-card";
import { Card } from "@/components/ui/card";
import { BookingStatusBadge, KycStatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime, formatINR } from "@/lib/utils";
import { Wallet, Briefcase, Star, CheckCircle2, CalendarClock, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProviderOverviewPage() {
  const session = await requireRole("PROVIDER");
  const providerId = session.user.providerId!;

  const [kpis, upcomingJobs] = await Promise.all([
    getProviderKpis(providerId),
    prisma.booking.findMany({
      where: { providerId, status: { in: ["REQUESTED", "ACCEPTED", "IN_PROGRESS"] } },
      orderBy: { scheduledAt: "asc" },
      take: 6,
      include: { service: true, customer: { include: { user: true } }, address: true },
    }),
  ]);

  const firstName = session.user.name?.split(" ")[0] ?? "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900">
          {greeting}, {firstName}
        </h1>
        <KycStatusBadge status={kpis.provider?.kycStatus ?? "NOT_SUBMITTED"} />
      </div>

      {kpis.provider?.kycStatus !== "VERIFIED" && (
        <Card className="mt-4 flex items-center gap-3 border-marigold-500/30 bg-marigold-100 p-4">
          <AlertTriangle size={18} className="shrink-0 text-marigold-600" />
          <p className="text-sm text-marigold-600">
            Complete your KYC verification to start accepting jobs and appear higher in search.{" "}
            <Link href="/provider/kyc" className="font-medium underline">
              Submit now
            </Link>
          </p>
        </Card>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Today's earnings" value={formatINR(kpis.todayEarning)} icon={Wallet} />
        <StatCard label="Upcoming jobs" value={String(kpis.upcomingCount)} icon={CalendarClock} />
        <StatCard label="Customer rating" value={`${kpis.ratingAvg.toFixed(1)} ★`} icon={Star} />
        <StatCard label="Acceptance rate" value={`${kpis.acceptanceRate}%`} icon={CheckCircle2} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-ink-900">
              <Briefcase size={17} /> Upcoming
            </h2>
            <Link href="/provider/jobs" className="text-sm font-medium text-brand-600 hover:underline">
              View all jobs
            </Link>
          </div>
          {upcomingJobs.length === 0 ? (
            <EmptyState icon={Briefcase} title="No upcoming jobs" description="New job requests will show up here." />
          ) : (
            <div className="space-y-3">
              {upcomingJobs.map((b) => (
                <Card key={b.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium text-ink-900">{b.service.name}</p>
                    <p className="text-sm text-ink-500">{b.customer.user.name}</p>
                    <p className="mt-1 text-sm text-ink-500">{formatDateTime(b.scheduledAt)}</p>
                    <p className="text-xs text-ink-400">{b.address.locality}</p>
                  </div>
                  <div className="text-right">
                    <BookingStatusBadge status={b.status} />
                    {b.priceQuoted && <p className="mt-1.5 font-semibold text-ink-900">{formatINR(b.priceQuoted)}</p>}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 font-semibold text-ink-900">Earnings</h2>
          <Card className="divide-y divide-ink-100 p-0">
            <div className="flex items-center justify-between p-4">
              <span className="text-sm text-ink-500">Today</span>
              <span className="font-semibold text-ink-900">{formatINR(kpis.todayEarning)}</span>
            </div>
            <div className="flex items-center justify-between p-4">
              <span className="text-sm text-ink-500">This week</span>
              <span className="font-semibold text-ink-900">{formatINR(kpis.weekEarning)}</span>
            </div>
            <div className="flex items-center justify-between p-4">
              <span className="text-sm text-ink-500">This month</span>
              <span className="font-semibold text-ink-900">{formatINR(kpis.monthEarning)}</span>
            </div>
          </Card>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Card className="p-4 text-center">
              <p className="text-xl font-semibold text-ink-900">{kpis.completedJobs}</p>
              <p className="text-xs text-ink-500">Jobs completed</p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-xl font-semibold text-ink-900">{kpis.repeatCustomers}</p>
              <p className="text-xs text-ink-500">Repeat customers</p>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
