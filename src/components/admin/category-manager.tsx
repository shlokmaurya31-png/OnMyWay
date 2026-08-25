"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface CategoryData {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  serviceCount: number;
}

export function CategoryManager({ categories }: { categories: CategoryData[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, icon: icon || undefined }),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(json.error ?? "Could not create category");
      return;
    }
    setName("");
    setIcon("");
    setShowForm(false);
    router.refresh();
  }

  async function toggle(id: string, isActive: boolean) {
    await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {categories.map((c) => (
        <Card key={c.id} className="flex items-center justify-between p-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="font-medium text-ink-900">{c.name}</p>
              <Badge tone={c.isActive ? "success" : "neutral"}>{c.isActive ? "Active" : "Hidden"}</Badge>
            </div>
            <p className="text-sm text-ink-500">{c.serviceCount} services · /{c.slug}</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => toggle(c.id, c.isActive)}>
            {c.isActive ? "Hide" : "Show"}
          </Button>
        </Card>
      ))}

      {!showForm ? (
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:underline">
          <Plus size={15} /> Add category
        </button>
      ) : (
        <Card className="space-y-3 p-4">
          {error && <p className="rounded-lg bg-brick-100 px-3 py-2 text-sm text-brick-600">{error}</p>}
          <div>
            <Label>Category name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Pet Care" />
          </div>
          <div>
            <Label>Icon (lucide icon name, optional)</Label>
            <Input value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="e.g. PawPrint" />
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={create} disabled={saving || !name}>
              {saving ? "Creating…" : "Create category"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
