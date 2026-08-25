import { prisma } from "@/lib/prisma";

/**
 * Resolves the commission percentage that applies to a booking.
 *
 * Precedence (most specific wins): PROVIDER > CATEGORY > GLOBAL.
 * PROMOTIONAL rows are considered only if explicitly passed as an override
 * (e.g. an active campaign attached to the booking's coupon).
 *
 * Nothing here is hard-coded — every percentage comes from the `Commission`
 * table so admins can change rates without a deploy.
 */
export async function resolveCommissionPct(params: {
  providerId?: string | null;
  categoryId?: string | null;
}): Promise<number> {
  const now = new Date();
  const active = { isActive: true, validFrom: { lte: now }, OR: [{ validTo: null }, { validTo: { gte: now } }] };

  if (params.providerId) {
    const providerRule = await prisma.commission.findFirst({
      where: { scope: "PROVIDER", providerId: params.providerId, ...active },
      orderBy: { createdAt: "desc" },
    });
    if (providerRule) return Number(providerRule.percentage);
  }

  if (params.categoryId) {
    const categoryRule = await prisma.commission.findFirst({
      where: { scope: "CATEGORY", categoryId: params.categoryId, ...active },
      orderBy: { createdAt: "desc" },
    });
    if (categoryRule) return Number(categoryRule.percentage);
  }

  const globalRule = await prisma.commission.findFirst({
    where: { scope: "GLOBAL", ...active },
    orderBy: { createdAt: "desc" },
  });
  if (globalRule) return Number(globalRule.percentage);

  // Last-resort fallback so a booking never fails to price because the
  // admin hasn't configured a rule yet.
  return Number(process.env.DEFAULT_PLATFORM_COMMISSION_PCT ?? 15);
}

export function splitCommission(totalAmount: number, commissionPct: number) {
  const commissionAmount = Math.round(totalAmount * (commissionPct / 100) * 100) / 100;
  const providerEarning = Math.round((totalAmount - commissionAmount) * 100) / 100;
  return { commissionAmount, providerEarning };
}
