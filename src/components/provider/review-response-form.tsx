"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

export function ReviewResponseForm({ reviewId, existing }: { reviewId: string; existing?: string }) {
  const router = useRouter();
  const [text, setText] = useState(existing ?? "");
  const [editing, setEditing] = useState(!existing);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await fetch(`/api/reviews/${reviewId}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ response: text }),
    });
    setSaving(false);
    if (res.ok) {
      setEditing(false);
      router.refresh();
    }
  }

  if (!editing && existing) {
    return (
      <div className="mt-3 rounded-lg bg-ink-50 p-3 text-sm">
        <p className="mb-1 font-medium text-ink-700">Your response</p>
        <p className="text-ink-600">{existing}</p>
        <button onClick={() => setEditing(true)} className="mt-1 text-xs font-medium text-brand-600 hover:underline">
          Edit
        </button>
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      <Textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Reply to this review…" />
      <Button size="sm" onClick={save} disabled={saving || !text.trim()}>
        {saving ? "Saving…" : "Post reply"}
      </Button>
    </div>
  );
}
