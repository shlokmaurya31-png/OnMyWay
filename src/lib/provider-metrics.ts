import { prisma } from "@/lib/prisma";
import { splitCommission } from "@/lib/commission";

function startOf(period: "day" | "week" | "month", from = new Date()) {
  const d = new Date(from);
  if (period === "day") {
    d.setHours(0, 0, 0, 0);
  } else if (period === "week") {
    const day = d.getDay();
    d.setDate(d.getDate() - day);
    d.setHours(0, 0, 0, 0);
  } else {
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
  }
  return d;
}

export async function getProviderKpis(providerId: string) {
  const [provider, completedBookings, decidedCounts, upcomingCount, customersAgg] = await Promise.all([
    prisma.provider.findUnique({ where: { id: providerId } }),
    prisma.booking.findMany({
      where: { providerId, status: "COMPLETED", completedAt: { not: null } },
      select: { completedAt: true, priceFinal: true, priceQuoted: true, commissionPct: true },
    }),
    prisma.booking.groupBy({
      by: ["status"],
      where: { providerId, status: { in: ["ACCEPTED", "IN_PROGRESS", "COMPLETED", "REJECTED"] } },
      _count: true,
    }),
    prisma.booking.count({
      where: { providerId, status: { in: ["REQUESTED", "ACCEPTED", "IN_PROGRESS"] }, scheduledAt: { gte: new Date() } },
    }),
    prisma.booking.groupBy({
      by: ["customerId"],
      where: { providerId, status: "COMPLETED" },
      _count: true,
    }),
  ]);

  const todayStart = startOf("day");
  const weekStart = startOf("week");
  const monthStart = startOf("month");

  let todayEarning = 0;
  let weekEarning = 0;
  let monthEarning = 0;

  for (const b of completedBookings) {
    if (!b.completedAt) continue;
    const amount = Number(b.priceFinal ?? b.priceQuoted ?? 0);
    const { providerEarning } = splitCommission(amount, Number(b.commissionPct ?? 15));
    if (b.completedAt >= todayStart) todayEarning += providerEarning;
    if (b.completedAt >= weekStart) weekEarning += providerEarning;
    if (b.completedAt >= monthStart) monthEarning += providerEarning;
  }

  const accepted = decidedCounts.filter((c) => c.status !== "REJECTED").reduce((sum, c) => sum + c._count, 0);
  const rejected = decidedCounts.find((c) => c.status === "REJECTED")?._count ?? 0;
  const totalDecided = accepted + rejected;
  const acceptanceRate = totalDecided > 0 ? Math.round((accepted / totalDecided) * 100) : Number(provider?.acceptanceRate ?? 100);

  const repeatCustomers = customersAgg.filter((c) => c._count > 1).length;

  return {
    provider,
    todayEarning,
    weekEarning,
    monthEarning,
    upcomingCount,
    completedJobs: provider?.completedJobs ?? 0,
    acceptanceRate,
    ratingAvg: Number(provider?.ratingAvg ?? 0),
    ratingCount: provider?.ratingCount ?? 0,
    repeatCustomers,
  };
}
