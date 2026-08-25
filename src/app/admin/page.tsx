import Link from "next/link";
import { getAdminOverview } from "@/lib/admin-metrics";
import { StatCard } from "@/components/ui/stat-card";
import { Card } from "@/components/ui/card";
import { BarTrendChart } from "@/components/charts/bar-trend-chart";
import { BookingStatusBadge, KycStatusBadge } from "@/components/ui/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { formatDateTime, formatINR } from "@/lib/utils";
import { Wallet, TrendingUp, Users, Briefcase, CalendarCheck, Repeat } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const data = await getAdminOverview();

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">Command center</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total GMV" value={formatINR(data.gmv)} icon={TrendingUp} />
        <StatCard label="Platform revenue" value={formatINR(data.revenue)} icon={Wallet} />
        <StatCard label="Customers" value={data.customerCount.toLocaleString("en-IN")} icon={Users} />
        <StatCard label="Providers" value={data.providerCount.toLocaleString("en-IN")} icon={Briefcase} />
        <StatCard label="Bookings" value={data.bookingCount.toLocaleString("en-IN")} icon={CalendarCheck} />
        <StatCard label="Active subscriptions" value={data.activeSubs.toLocaleString("en-IN")} icon={Repeat} />
        <StatCard label="Pending KYC" value={data.pendingKyc.toLocaleString("en-IN")} />
        <StatCard label="Failed payments" value={data.failedPayments.toLocaleString("en-IN")} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <p className="mb-4 font-semibold text-ink-900">GMV — last 6 months</p>
          <BarTrendChart data={data.monthlyTrend.map((m) => ({ label: m.label, value: m.gmv }))} />
        </Card>
        <Card className="p-5">
          <p className="mb-4 font-semibold text-ink-900">Bookings completed — last 6 months</p>
          <BarTrendChart data={data.monthlyTrend.map((m) => ({ label: m.label, value: m.bookings }))} />
        </Card>
        <Card className="p-5">
          <p className="mb-4 font-semibold text-ink-900">Category performance (GMV)</p>
          <BarTrendChart data={data.categoryPerf} />
        </Card>
        <Card className="p-5">
          <p className="mb-4 font-semibold text-ink-900">City performance (GMV)</p>
          <BarTrendChart data={data.cityPerf} />
        </Card>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between p-5 pb-0">
            <p className="font-semibold text-ink-900">Recent bookings</p>
            <Link href="/admin/bookings" className="text-sm font-medium text-brand-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-ink-100 p-5">
            {data.recentBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-ink-900">{b.service.name}</p>
                  <p className="text-xs text-ink-400">
                    {b.customer.user.name} → {b.provider?.user.name ?? "unassigned"}
                  </p>
                </div>
                <BookingStatusBadge status={b.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between p-5 pb-0">
            <p className="font-semibold text-ink-900">New providers</p>
            <Link href="/admin/providers" className="text-sm font-medium text-brand-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-ink-100 p-5">
            {data.newProviders.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2.5">
                  <Avatar name={p.businessName || p.user.name} size={30} />
                  <div>
                    <p className="text-sm font-medium text-ink-900">{p.businessName || p.user.name}</p>
                    <p className="text-xs text-ink-400">
                      {p.city?.name} · {formatDateTime(p.createdAt)}
                    </p>
                  </div>
                </div>
                <KycStatusBadge status={p.kycStatus} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
