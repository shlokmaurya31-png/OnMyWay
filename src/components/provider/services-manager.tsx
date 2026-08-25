"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils";

interface OfferedService {
  id: string;
  price: string | number;
  priceType: string;
  isActive: boolean;
  service: { id: string; name: string; unit: string | null; category: { name: string } };
}

interface AvailableService {
  id: string;
  name: string;
  priceType: string;
  basePrice: string | number | null;
  category: { name: string };
}

export function ServicesManager({
  offered,
  available,
}: {
  offered: OfferedService[];
  available: AvailableService[];
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    serviceId: available[0]?.id ?? "",
    price: available[0]?.basePrice?.toString() ?? "",
    priceType: available[0]?.priceType ?? "FIXED",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const offeredIds = new Set(offered.map((o) => o.service.id));
  const addable = available.filter((s) => !offeredIds.has(s.id));

  async function addService() {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/provider/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(json.error ?? "Could not add service");
      return;
    }
    setShowForm(false);
    router.refresh();
  }

  async function toggleActive(id: string, isActive: boolean) {
    await fetch(`/api/provider/services/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    router.refresh();
  }

  async function updatePrice(id: string, price: string) {
    await fetch(`/api/provider/services/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: Number(price) }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {offered.map((o) => (
        <Card key={o.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <p className="font-medium text-ink-900">{o.service.name}</p>
              <Badge tone={o.isActive ? "success" : "neutral"}>{o.isActive ? "Active" : "Paused"}</Badge>
            </div>
            <p className="text-sm text-ink-500">{o.service.category.name}</p>
          </div>
          <div className="flex items-center gap-2">
            {o.priceType !== "QUOTE" ? (
              <div className="flex items-center gap-1">
                <span className="text-sm text-ink-400">₹</span>
                <Input
                  type="number"
                  defaultValue={Number(o.price)}
                  onBlur={(e) => updatePrice(o.id, e.target.value)}
                  className="h-9 w-24"
                />
                {o.service.unit && <span className="text-xs text-ink-400">{o.service.unit}</span>}
              </div>
            ) : (
              <span className="text-sm text-ink-500">Quote-based</span>
            )}
            <Button size="sm" variant="outline" onClick={() => toggleActive(o.id, o.isActive)}>
              {o.isActive ? "Pause" : "Resume"}
            </Button>
          </div>
        </Card>
      ))}

      {offered.length === 0 && <p className="text-sm text-ink-500">You haven&apos;t listed any services yet.</p>}

      {!showForm ? (
        addable.length > 0 && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:underline"
          >
            <Plus size={15} /> Add a service you offer
          </button>
        )
      ) : (
        <Card className="space-y-3 p-4">
          {error && <p className="rounded-lg bg-brick-100 px-3 py-2 text-sm text-brick-600">{error}</p>}
          <div>
            <Label>Service</Label>
            <Select
              value={form.serviceId}
              onChange={(e) => {
                const svc = addable.find((s) => s.id === e.target.value);
                setForm({ serviceId: e.target.value, price: svc?.basePrice?.toString() ?? "", priceType: svc?.priceType ?? "FIXED" });
              }}
            >
              {addable.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.category.name} — {s.name}
                </option>
              ))}
            </Select>
          </div>
          {form.priceType !== "QUOTE" && (
            <div>
              <Label>Your price (₹)</Label>
              <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
          )}
          <div className="flex gap-2">
            <Button size="sm" onClick={addService} disabled={saving}>
              {saving ? "Adding…" : "Add service"}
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
