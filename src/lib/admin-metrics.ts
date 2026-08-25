import { prisma } from "@/lib/prisma";
import { splitCommission } from "@/lib/commission";

export async function getAdminOverview() {
  const [completedBookings, customerCount, providerCount, bookingCount, activeSubs, newProviders, pendingKyc, recentBookings, failedPayments] =
    await Promise.all([
      prisma.booking.findMany({
        where: { status: "COMPLETED" },
        select: { completedAt: true, priceFinal: true, priceQuoted: true, commissionPct: true, service: { select: { category: { select: { name: true } } } }, address: { select: { city: { select: { name: true } } } } },
      }),
      prisma.customer.count(),
      prisma.provider.count(),
      prisma.booking.count(),
      prisma.subscription.count({ where: { status: "ACTIVE" } }),
      prisma.provider.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { user: true, city: true },
      }),
      prisma.provider.count({ where: { kycStatus: { in: ["PENDING", "UNDER_REVIEW"] } } }),
      prisma.booking.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { customer: { include: { user: true } }, provider: { include: { user: true } }, service: true },
      }),
      prisma.payment.count({ where: { status: "FAILED" } }),
    ]);

  let gmv = 0;
  let revenue = 0;
  const months: { label: string; key: string; gmv: number; bookings: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ label: d.toLocaleDateString("en-IN", { month: "short" }), key: `${d.getFullYear()}-${d.getMonth()}`, gmv: 0, bookings: 0 });
  }
  const categoryPerf = new Map<string, number>();
  const cityPerf = new Map<string, number>();

  for (const b of completedBookings) {
    const amount = Number(b.priceFinal ?? b.priceQuoted ?? 0);
    const { commissionAmount } = splitCommission(amount, Number(b.commissionPct ?? 15));
    gmv += amount;
    revenue += commissionAmount;

    const catName = b.service.category.name;
    categoryPerf.set(catName, (categoryPerf.get(catName) ?? 0) + amount);
    const cityName = b.address.city?.name ?? "Unknown";
    cityPerf.set(cityName, (cityPerf.get(cityName) ?? 0) + amount);

    if (b.completedAt) {
      const key = `${b.completedAt.getFullYear()}-${b.completedAt.getMonth()}`;
      const bucket = months.find((m) => m.key === key);
      if (bucket) {
        bucket.gmv += amount;
        bucket.bookings += 1;
      }
    }
  }

  return {
    gmv,
    revenue,
    customerCount,
    providerCount,
    bookingCount,
    activeSubs,
    pendingKyc,
    failedPayments,
    monthlyTrend: months,
    categoryPerf: Array.from(categoryPerf.entries()).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6),
    cityPerf: Array.from(cityPerf.entries()).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6),
    newProviders,
    recentBookings,
  };
}
