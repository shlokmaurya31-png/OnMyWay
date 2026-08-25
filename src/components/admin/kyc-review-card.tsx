"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { KycStatusBadge } from "@/components/ui/status-badge";

export interface KycReviewData {
  providerId: string;
  name: string;
  legalName: string;
  idType: string;
  idNumberLast4: string;
  status: string;
  submittedAt: string;
}

export function KycReviewCard({ data }: { data: KycReviewData }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [showReject, setShowReject] = useState(false);
  const [reason, setReason] = useState("");

  async function act(action: "approve" | "reject") {
    setLoading(action);
    await fetch(`/api/admin/kyc/${data.providerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, reason }),
    });
    setLoading(null);
    setShowReject(false);
    router.refresh();
  }

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={data.name} size={40} />
          <div>
            <p className="font-medium text-ink-900">{data.name}</p>
            <p className="text-sm text-ink-500">
              {data.idType.replace("_", " ")} ending in {data.idNumberLast4}
            </p>
            <p className="text-xs text-ink-400">Legal name: {data.legalName}</p>
          </div>
        </div>
        <KycStatusBadge status={data.status} />
      </div>

      {data.status === "UNDER_REVIEW" && (
        <div className="mt-4 flex gap-2 border-t border-ink-100 pt-3">
          <Button size="sm" onClick={() => act("approve")} disabled={loading !== null}>
            Approve
          </Button>
          <Button size="sm" variant="outline" onClick={() => setShowReject(true)} disabled={loading !== null}>
            Reject
          </Button>
        </div>
      )}

      {showReject && (
        <div className="mt-3 space-y-2">
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="Rejection reason (shown to provider)"
            className="w-full rounded-lg border border-ink-200 p-2 text-sm outline-none focus:border-brand-500"
          />
          <Button size="sm" variant="danger" onClick={() => act("reject")} disabled={loading !== null}>
            Confirm rejection
          </Button>
        </div>
      )}
    </Card>
  );
}
