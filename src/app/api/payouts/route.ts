import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { splitCommission } from "@/lib/commission";
import { notify } from "@/lib/notifications";

async function getAvailableBalance(providerId: string) {
  const [completed, payouts] = await Promise.all([
    prisma.booking.findMany({
      where: { providerId, status: "COMPLETED" },
      select: { priceFinal: true, priceQuoted: true, commissionPct: true },
    }),
    prisma.payout.findMany({ where: { providerId, status: { in: ["PENDING", "PROCESSING", "PAID"] } } }),
  ]);
  const totalEarned = completed.reduce((sum, b) => {
    const amount = Number(b.priceFinal ?? b.priceQuoted ?? 0);
    return sum + splitCommission(amount, Number(b.commissionPct ?? 15)).providerEarning;
  }, 0);
  const totalRequested = payouts.reduce((sum, p) => sum + Number(p.amount), 0);
  return Math.max(0, Math.round((totalEarned - totalRequested) * 100) / 100);
}

export async function GET() {
  const session = await getSession();
  if (!session?.user?.providerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [payouts, availableBalance] = await Promise.all([
    prisma.payout.findMany({ where: { providerId: session.user.providerId }, orderBy: { requestedAt: "desc" } }),
    getAvailableBalance(session.user.providerId),
  ]);
  return NextResponse.json({ payouts, availableBalance });
}

export async function POST() {
  const session = await getSession();
  if (!session?.user?.providerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const availableBalance = await getAvailableBalance(session.user.providerId);
  if (availableBalance <= 0) {
    return NextResponse.json({ error: "No available balance to withdraw" }, { status: 400 });
  }

  const now = new Date();
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const payout = await prisma.payout.create({
    data: {
      providerId: session.user.providerId,
      amount: availableBalance,
      status: "PENDING",
      periodStart,
      periodEnd: now,
    },
  });

  const provider = await prisma.provider.findUnique({ where: { id: session.user.providerId }, include: { user: true } });
  if (provider) {
    await notify({
      userId: provider.user.id,
      type: "PAYMENT",
      title: "Payout requested",
      body: `Your withdrawal request for ₹${availableBalance.toLocaleString("en-IN")} has been submitted.`,
      data: { payoutId: payout.id },
    });
  }

  return NextResponse.json({ success: true, payout });
}
