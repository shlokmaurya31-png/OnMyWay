"use client";

import { useState } from "react";
import { Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function ReviewDialog({
  bookingId,
  onClose,
  onDone,
}: {
  bookingId: string;
  onClose: () => void;
  onDone: () => void;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, ratingOverall: rating, comment }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const json = await res.json();
      setError(json.error ?? "Could not submit review");
      return;
    }
    onDone();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-pop">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-ink-900">Rate your experience</p>
          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {error && <p className="mt-3 rounded-lg bg-brick-100 px-3 py-2 text-sm text-brick-600">{error}</p>}
        <div className="mt-4 flex justify-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setRating(n)}>
              <Star size={28} className={cn(n <= rating ? "fill-marigold-500 text-marigold-500" : "text-ink-200")} />
            </button>
          ))}
        </div>
        <Textarea
          className="mt-4"
          rows={3}
          placeholder="How was the service? (optional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <Button className="mt-4 w-full" onClick={submit} disabled={submitting}>
          {submitting ? "Submitting…" : "Submit review"}
        </Button>
      </div>
    </div>
  );
}
