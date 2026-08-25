import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { Card } from "@/components/ui/card";
import { KycStatusBadge } from "@/components/ui/status-badge";
import { KycForm } from "@/components/provider/kyc-form";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProviderKycPage() {
  const session = await requireRole("PROVIDER");
  const kyc = await prisma.kYC.findUnique({ where: { providerId: session.user.providerId } });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900">KYC verification</h1>
        <KycStatusBadge status={kyc?.status ?? "NOT_SUBMITTED"} />
      </div>

      {kyc?.status === "VERIFIED" && (
        <Card className="mb-6 flex items-center gap-3 border-ledger-500/30 bg-ledger-100 p-4">
          <CheckCircle2 size={18} className="text-ledger-600" />
          <p className="text-sm text-ledger-600">You&apos;re verified. Customers see a &ldquo;Verified&rdquo; badge on your profile.</p>
        </Card>
      )}
      {kyc?.status === "UNDER_REVIEW" && (
        <Card className="mb-6 flex items-center gap-3 border-sky-200 bg-sky-50 p-4">
          <Clock size={18} className="text-sky-600" />
          <p className="text-sm text-sky-800">Your documents are under review. This usually takes 24–48 hours.</p>
        </Card>
      )}
      {kyc?.status === "REJECTED" && (
        <Card className="mb-6 flex items-center gap-3 border-brick-500/30 bg-brick-100 p-4">
          <XCircle size={18} className="text-brick-600" />
          <div>
            <p className="text-sm text-brick-600">Your submission was rejected.</p>
            {kyc.rejectionReason && <p className="text-sm text-brick-600">Reason: {kyc.rejectionReason}</p>}
          </div>
        </Card>
      )}

      {(!kyc || kyc.status === "REJECTED") && <KycForm />}

      {kyc && kyc.status !== "NOT_SUBMITTED" && (
        <Card className="mt-6 p-5 text-sm text-ink-600">
          <p>
            <span className="text-ink-400">Legal name:</span> {kyc.legalName}
          </p>
          <p className="mt-1">
            <span className="text-ink-400">ID:</span> {kyc.idType.replace("_", " ")} ending in {kyc.idNumberLast4}
          </p>
        </Card>
      )}
    </div>
  );
}
