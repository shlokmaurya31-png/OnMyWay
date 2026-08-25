"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookingStatusBadge } from "@/components/ui/status-badge";
import { formatDateTime, formatINR } from "@/lib/utils";
import { ReviewDialog } from "@/components/booking/review-dialog";

export interface BookingCardData {
  id: string;
  bookingNumber: string;
  status: string;
  scheduledAt: string;
  serviceName: string;
  otherPartyName: string;
  addressLine?: string;
  price: number | null;
  hasReview?: boolean;
}

export function BookingCard({
  booking,
  viewerRole,
}: {
  booking: BookingCardData;
  viewerRole: "CUSTOMER" | "PROVIDER";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [showCancel, setShowCancel] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [reason, setReason] = useState("");

  async function act(action: string, extra?: Record<string, unknown>) {
    setLoading(action);
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
    });
    setLoading(null);
    if (res.ok) {
      setShowCancel(false);
      router.refresh();
    }
  }

  const canCancel = ["REQUESTED", "ACCEPTED", "PENDING_CONFIRMATION"].includes(booking.status);
  const canReview = viewerRole === "CUSTOMER" && booking.status === "COMPLETED" && !booking.hasReview;

  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-ink-400">#{booking.bookingNumber}</p>
          <p className="font-medium text-ink-900">{booking.serviceName}</p>
          <p className="text-sm text-ink-500">{booking.otherPartyName}</p>
          <p className="mt-1 text-sm text-ink-500">{formatDateTime(booking.scheduledAt)}</p>
          {booking.addressLine && (
            <p className="mt-1 flex items-center gap-1 text-xs text-ink-400">
              <MapPin size={12} /> {booking.addressLine}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
          <BookingStatusBadge status={booking.status} />
          {booking.price !== null && <p className="text-sm font-semibold text-ink-900">{formatINR(booking.price)}</p>}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-ink-100 pt-3">
        {viewerRole === "PROVIDER" && ["REQUESTED", "PENDING_CONFIRMATION"].includes(booking.status) && (
          <>
            <Button size="sm" onClick={() => act("accept")} disabled={loading !== null}>
              Accept
            </Button>
            <Button size="sm" variant="outline" onClick={() => act("reject")} disabled={loading !== null}>
              Decline
            </Button>
          </>
        )}
        {viewerRole === "PROVIDER" && booking.status === "ACCEPTED" && (
          <Button size="sm" onClick={() => act("start")} disabled={loading !== null}>
            Mark as started
          </Button>
        )}
        {viewerRole === "PROVIDER" && ["ACCEPTED", "IN_PROGRESS"].includes(booking.status) && (
          <Button size="sm" onClick={() => act("complete")} disabled={loading !== null}>
            Mark as completed
          </Button>
        )}
        {canReview && (
          <Button size="sm" onClick={() => setShowReview(true)}>
            Leave a review
          </Button>
        )}
        {canCancel && (
          <Button size="sm" variant="ghost" onClick={() => setShowCancel(true)}>
            Cancel
          </Button>
        )}
      </div>

      {showCancel && (
        <div className="mt-3 rounded-xl border border-ink-200 p-3">
          <p className="mb-2 flex items-center justify-between text-sm font-medium text-ink-800">
            Why are you cancelling?
            <button onClick={() => setShowCancel(false)}>
              <X size={15} />
            </button>
          </p>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-ink-200 p-2 text-sm outline-none focus:border-brand-500"
            placeholder="Optional, but helps us improve"
          />
          <Button size="sm" variant="danger" className="mt-2" onClick={() => act("cancel", { reason })} disabled={loading !== null}>
            Confirm cancellation
          </Button>
        </div>
      )}

      {showReview && (
        <ReviewDialog bookingId={booking.id} onClose={() => setShowReview(false)} onDone={() => router.refresh()} />
      )}
    </Card>
  );
}
