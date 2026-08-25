"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface Rule {
  id: string;
  scope: string;
  percentage: string | number;
  isActive: boolean;
  categoryName?: string | null;
  providerName?: string | null;
}

export function CommissionManager({
  rules,
  categories,
}: {
  rules: Rule[];
  categories: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({ scope: "GLOBAL", categoryId: "", percentage: "15" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/commission", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scope: form.scope,
        categoryId: form.scope === "CATEGORY" ? form.categoryId : undefined,
        percentage: form.percentage,
      }),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(json.error ?? "Could not save rule");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-3 p-5">
        <p className="font-semibold text-ink-900">Add a commission rule</p>
        {error && <p className="rounded-lg bg-brick-100 px-3 py-2 text-sm text-brick-600">{error}</p>}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label>Scope</Label>
            <Select value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })}>
              <option value="GLOBAL">Global (platform default)</option>
              <option value="CATEGORY">Category-specific</option>
            </Select>
          </div>
          {form.scope === "CATEGORY" && (
            <div>
              <Label>Category</Label>
              <Select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
          )}
          <div>
            <Label>Percentage</Label>
            <Input type="number" min={0} max={100} value={form.percentage} onChange={(e) => setForm({ ...form, percentage: e.target.value })} />
          </div>
        </div>
        <Button size="sm" onClick={save} disabled={saving || (form.scope === "CATEGORY" && !form.categoryId)}>
          {saving ? "Saving…" : "Save rule"}
        </Button>
      </Card>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink-900">Active rules</p>
        {rules.filter((r) => r.isActive).map((r) => (
          <Card key={r.id} className="flex items-center justify-between p-4">
            <div className="flex items-center gap-2">
              <Badge tone="brand">{r.scope}</Badge>
              <span className="text-sm text-ink-700">{r.categoryName ?? r.providerName ?? "Platform-wide"}</span>
            </div>
            <span className="font-semibold text-ink-900">{Number(r.percentage)}%</span>
          </Card>
        ))}
      </div>
    </div>
  );
}
