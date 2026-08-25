import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { splitCommission } from "@/lib/commission";
import { Card } from "@/components/ui/card";
import { BarTrendChart } from "@/components/charts/bar-trend-chart";
import { PayoutWidget } from "@/components/provider/payout-widget";

export const dynamic = "force-dynamic";

export default async function ProviderEarningsPage() {
  const session = await requireRole("PROVIDER");
  const providerId = session.user.providerId!;

  const [completed, payouts] = await Promise.all([
    prisma.booking.findMany({
      where: { providerId, status: "COMPLETED" },
      select: { completedAt: true, priceFinal: true, priceQuoted: true, commissionPct: true },
    }),
    prisma.payout.findMany({ where: { providerId }, orderBy: { requestedAt: "desc" } }),
  ]);

  const months: { label: string; value: number; key: string }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ label: d.toLocaleDateString("en-IN", { month: "short" }), value: 0, key: `${d.getFullYear()}-${d.getMonth()}` });
  }

  let totalEarned = 0;
  for (const b of completed) {
    if (!b.completedAt) continue;
    const amount = Number(b.priceFinal ?? b.priceQuoted ?? 0);
    const { providerEarning } = splitCommission(amount, Number(b.commissionPct ?? 15));
    totalEarned += providerEarning;
    const key = `${b.completedAt.getFullYear()}-${b.completedAt.getMonth()}`;
    const bucket = months.find((m) => m.key === key);
    if (bucket) bucket.value += providerEarning;
  }

  const totalRequested = payouts.reduce((sum, p) => sum + Number(p.amount), 0);
  const availableBalance = Math.max(0, Math.round((totalEarned - totalRequested) * 100) / 100);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">Earnings</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="p-5">
          <p className="mb-4 font-semibold text-ink-900">Last 6 months</p>
          <BarTrendChart data={months} />
        </Card>
        <PayoutWidget
          availableBalance={availableBalance}
          payouts={payouts.map((p) => ({ id: p.id, amount: p.amount.toString(), status: p.status, requestedAt: p.requestedAt.toISOString() }))}
        />
      </div>
    </div>
  );
}
