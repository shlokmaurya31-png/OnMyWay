import { prisma } from "@/lib/prisma";
import { KycReviewCard } from "@/components/admin/kyc-review-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminKycPage() {
  const submissions = await prisma.kYC.findMany({
    orderBy: { submittedAt: "desc" },
    include: { provider: { include: { user: true } } },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">KYC review</h1>
      {submissions.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="No KYC submissions yet" />
      ) : (
        <div className="space-y-3">
          {submissions.map((k) => (
            <KycReviewCard
              key={k.id}
              data={{
                providerId: k.providerId,
                name: k.provider.businessName || k.provider.user.name,
                legalName: k.legalName,
                idType: k.idType,
                idNumberLast4: k.idNumberLast4,
                status: k.status,
                submittedAt: k.submittedAt.toISOString(),
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
