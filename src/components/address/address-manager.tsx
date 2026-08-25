"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Plus, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface AddressData {
  id: string;
  label: string;
  line1: string;
  locality: string;
  pincode: string;
  isDefault: boolean;
  city?: { name: string } | null;
}

export function AddressManager({
  initialAddresses,
  cities,
}: {
  initialAddresses: AddressData[];
  cities: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [addresses, setAddresses] = useState(initialAddresses);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    label: "Home",
    line1: "",
    locality: "",
    cityId: cities[0]?.id ?? "",
    pincode: "",
    state: "",
    isDefault: initialAddresses.length === 0,
  });

  async function save() {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(json.error ?? "Could not save address");
      return;
    }
    const city = cities.find((c) => c.id === form.cityId);
    setAddresses((prev) => [...prev, { ...json.address, city }]);
    setShowForm(false);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {addresses.map((a) => (
        <Card key={a.id} className="flex items-start gap-3 p-4">
          <MapPin size={18} className="mt-0.5 shrink-0 text-ink-400" />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-medium text-ink-900">{a.label}</p>
              {a.isDefault && <Badge tone="brand"><Star size={11} /> Default</Badge>}
            </div>
            <p className="text-sm text-ink-500">
              {a.line1}, {a.locality}, {a.city?.name} {a.pincode}
            </p>
          </div>
        </Card>
      ))}

      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:underline"
        >
          <Plus size={15} /> Add a new address
        </button>
      ) : (
        <Card className="space-y-3 p-4">
          {error && <p className="rounded-lg bg-brick-100 px-3 py-2 text-sm text-brick-600">{error}</p>}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Label</Label>
              <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
            </div>
            <div>
              <Label>City</Label>
              <Select value={form.cityId} onChange={(e) => setForm({ ...form, cityId: e.target.value })}>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div>
            <Label>Address line</Label>
            <Input value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <Label>Locality</Label>
              <Input value={form.locality} onChange={(e) => setForm({ ...form, locality: e.target.value })} />
            </div>
            <div>
              <Label>PIN code</Label>
              <Input
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })}
              />
            </div>
          </div>
          <div>
            <Label>State</Label>
            <Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink-700">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              className="h-4 w-4 rounded border-ink-300 text-brand-600"
            />
            Set as default address
          </label>
          <div className="flex gap-2">
            <Button size="sm" onClick={save} disabled={saving || !form.line1 || !form.pincode}>
              {saving ? "Saving…" : "Save address"}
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
