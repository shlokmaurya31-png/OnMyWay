"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";

const categories = ["Booking issue", "Payment issue", "Provider behaviour", "App bug", "Other"];

export function SupportTicketForm() {
  const router = useRouter();
  const [form, setForm] = useState({ category: categories[0], subject: "", description: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/support-tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSubmitting(false);
    if (!res.ok) {
      const json = await res.json();
      setError(json.error ?? "Could not submit ticket");
      return;
    }
    setForm({ category: categories[0], subject: "", description: "" });
    router.refresh();
  }

  return (
    <Card className="p-5">
      <form onSubmit={submit} className="space-y-4">
        {error && <p className="rounded-lg bg-brick-100 px-3 py-2 text-sm text-brick-600">{error}</p>}
        <div>
          <Label>Category</Label>
          <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label>Subject</Label>
          <Input value={form.subject} required onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        </div>
        <div>
          <Label>Description</Label>
          <Textarea
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Submitting…" : "Raise ticket"}
        </Button>
      </form>
    </Card>
  );
}
