import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Avatar } from "@/components/ui/avatar";
import { formatShortDate } from "@/lib/utils";
import { Star } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CustomerReviewsPage() {
  const session = await requireRole("CUSTOMER");
  const reviews = await prisma.review.findMany({
    where: { customerId: session.user.customerId },
    orderBy: { createdAt: "desc" },
    include: { provider: { include: { user: true } }, booking: { include: { service: true } } },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-ink-900">Your reviews</h1>
      <p className="mb-6 text-sm text-ink-500">Reviews you&apos;ve left for completed bookings.</p>

      {reviews.length === 0 ? (
        <EmptyState icon={Star} title="No reviews yet" description="Reviews unlock after a booking is completed." />
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <Card key={r.id} className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Avatar name={r.provider.businessName || r.provider.user.name} size={32} />
                  <div>
                    <p className="text-sm font-medium text-ink-900">
                      {r.provider.businessName || r.provider.user.name}
                    </p>
                    <p className="text-xs text-ink-400">{r.booking.service.name}</p>
                  </div>
                </div>
                <span className="flex items-center gap-1 text-sm font-medium text-ink-700">
                  <Star size={14} className="fill-marigold-500 text-marigold-500" /> {r.ratingOverall}.0
                </span>
              </div>
              {r.comment && <p className="mt-2.5 text-sm text-ink-600">{r.comment}</p>}
              <p className="mt-2 text-xs text-ink-400">{formatShortDate(r.createdAt)}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
