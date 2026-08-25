"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";

export function KycForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    legalName: "",
    idType: "AADHAAR",
    idNumber: "",
    bankAccountName: "",
    bankAccountNumber: "",
    bankIfsc: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/kyc", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSubmitting(false);
    if (!res.ok) {
      const json = await res.json();
      setError(json.error ?? "Could not submit KYC");
      return;
    }
    router.refresh();
  }

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-4">
        {error && <p className="rounded-lg bg-brick-100 px-3 py-2 text-sm text-brick-600">{error}</p>}
        <div>
          <Label>Legal name (as per ID)</Label>
          <Input required value={form.legalName} onChange={(e) => setForm({ ...form, legalName: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>ID type</Label>
            <Select value={form.idType} onChange={(e) => setForm({ ...form, idType: e.target.value })}>
              <option value="AADHAAR">Aadhaar</option>
              <option value="PAN">PAN</option>
              <option value="VOTER_ID">Voter ID</option>
              <option value="DRIVING_LICENSE">Driving licence</option>
              <option value="PASSPORT">Passport</option>
            </Select>
          </div>
          <div>
            <Label>ID number</Label>
            <Input required value={form.idNumber} onChange={(e) => setForm({ ...form, idNumber: e.target.value })} />
          </div>
        </div>
        <div className="border-t border-ink-100 pt-4">
          <p className="mb-3 text-sm font-medium text-ink-800">Bank details for payouts</p>
          <div className="space-y-3">
            <div>
              <Label>Account holder name</Label>
              <Input
                required
                value={form.bankAccountName}
                onChange={(e) => setForm({ ...form, bankAccountName: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Account number</Label>
                <Input
                  required
                  value={form.bankAccountNumber}
                  onChange={(e) => setForm({ ...form, bankAccountNumber: e.target.value })}
                />
              </div>
              <div>
                <Label>IFSC code</Label>
                <Input
                  required
                  value={form.bankIfsc}
                  onChange={(e) => setForm({ ...form, bankIfsc: e.target.value.toUpperCase() })}
                />
              </div>
            </div>
          </div>
        </div>
        <p className="text-xs text-ink-400">
          Your ID and bank details are encrypted at rest. Only the last 4 digits are ever shown, including to admins.
        </p>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Submitting…" : "Submit for verification"}
        </Button>
      </form>
    </Card>
  );
}
