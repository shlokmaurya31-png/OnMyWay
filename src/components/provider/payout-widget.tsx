"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatINR, formatShortDate } from "@/lib/utils";

interface PayoutData {
  id: string;
  amount: string | number;
  status: string;
  requestedAt: string;
}

const statusTone = { PENDING: "warning", PROCESSING: "info", PAID: "success", FAILED: "danger" } as const;

export function PayoutWidget({ availableBalance, payouts }: { availableBalance: number; payouts: PayoutData[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function requestPayout() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/payouts", { method: "POST" });
    setLoading(false);
    if (!res.ok) {
      const json = await res.json();
      setError(json.error ?? "Could not request payout");
      return;
    }
    router.refresh();
  }

  return (
    <Card className="p-5">
      <p className="text-sm text-ink-500">Available balance</p>
      <p className="mt-1 text-3xl font-semibold text-ink-900">{formatINR(availableBalance)}</p>
      {error && <p className="mt-2 text-sm text-brick-600">{error}</p>}
      <Button className="mt-4 w-full" onClick={requestPayout} disabled={loading || availableBalance <= 0}>
        {loading ? "Requesting…" : "Withdraw to bank account"}
      </Button>

      {payouts.length > 0 && (
        <div className="mt-5 space-y-2 border-t border-ink-100 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Recent withdrawals</p>
          {payouts.slice(0, 5).map((p) => (
            <div key={p.id} className="flex items-center justify-between text-sm">
              <span className="text-ink-500">{formatShortDate(p.requestedAt)}</span>
              <span className="font-medium text-ink-800">{formatINR(p.amount)}</span>
              <Badge tone={statusTone[p.status as keyof typeof statusTone] ?? "neutral"}>{p.status}</Badge>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
