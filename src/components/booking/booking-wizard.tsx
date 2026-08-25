"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Loader2, MapPin, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { formatINR, cn } from "@/lib/utils";
import type { DynamicFieldDef } from "@/lib/dynamic-fields";

interface AddressData {
  id: string;
  label: string;
  line1: string;
  locality: string;
  city?: { name: string } | null;
  pincode: string;
}

export function BookingWizard({
  providerId,
  providerServiceId,
  providerName,
  serviceName,
  price,
  priceType,
  unit,
  fields,
  initialAddresses,
  cities,
}: {
  providerId: string;
  providerServiceId: string;
  providerName: string;
  serviceName: string;
  price: number | null;
  priceType: string;
  unit?: string | null;
  fields: DynamicFieldDef[];
  initialAddresses: AddressData[];
  cities: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [scheduledAt, setScheduledAt] = useState("");
  const [addresses, setAddresses] = useState(initialAddresses);
  const [addressId, setAddressId] = useState(initialAddresses[0]?.id ?? "");
  const [showNewAddress, setShowNewAddress] = useState(initialAddresses.length === 0);
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    line1: "",
    locality: "",
    cityId: cities[0]?.id ?? "",
    pincode: "",
    state: "",
  });
  const [fieldAnswers, setFieldAnswers] = useState<Record<string, string>>({});
  const [instructions, setInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addressSaving, setAddressSaving] = useState(false);

  async function saveAddress() {
    setAddressSaving(true);
    setError(null);
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newAddress, isDefault: addresses.length === 0 }),
    });
    const json = await res.json();
    setAddressSaving(false);
    if (!res.ok) {
      setError(json.error ?? "Could not save address");
      return;
    }
    const city = cities.find((c) => c.id === newAddress.cityId);
    const saved = { ...json.address, city };
    setAddresses((prev) => [...prev, saved]);
    setAddressId(saved.id);
    setShowNewAddress(false);
  }

  async function submitBooking() {
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId: providerServiceId,
        providerId,
        addressId,
        scheduledAt: new Date(scheduledAt).toISOString(),
        instructions,
        fieldAnswers,
      }),
    });
    const json = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(json.error ?? "Could not create booking");
      return;
    }
    router.push(`/customer/bookings?confirmed=${json.bookingNumber}`);
  }

  const canProceedStep1 = scheduledAt && new Date(scheduledAt).getTime() > Date.now();
  const canProceedStep2 = !!addressId && !showNewAddress;
  const requiredFieldsFilled = fields.filter((f) => f.required).every((f) => fieldAnswers[f.key]);
  const stepLabels = ["Date & time", "Address", "Details", "Review"];

  return (
    <div>
      <div className="mb-8 flex border border-paper-rule">
        {stepLabels.map((label, i) => {
          const n = i + 1;
          const state = step > n ? "done" : step === n ? "current" : "upcoming";
          return (
            <div
              key={label}
              className={cn(
                "flex-1 border-r border-paper-rule px-3 py-2.5 last:border-r-0",
                state === "current" && "bg-brand-50"
              )}
            >
              <div className="flex items-center gap-1.5">
                {state === "done" ? (
                  <Check size={12} className="text-brand-600" />
                ) : (
                  <span
                    className={cn(
                      "font-mono text-[11px]",
                      state === "current" ? "text-brand-600" : "text-ink-300"
                    )}
                  >
                    {String(n).padStart(2, "0")}
                  </span>
                )}
                <span
                  className={cn(
                    "hidden text-xs font-medium sm:inline",
                    state === "current" ? "text-brand-700" : state === "done" ? "text-ink-700" : "text-ink-400"
                  )}
                >
                  {label}
                </span>
              </div>
              <div
                className={cn(
                  "mt-2 h-0.5 w-full",
                  state === "upcoming" ? "bg-paper-rule" : "bg-brand-600"
                )}
              />
            </div>
          );
        })}
      </div>

      {error && <div className="mb-4 rounded-xl bg-brick-100 px-4 py-2.5 text-sm text-brick-600">{error}</div>}

      <Card className="p-6">
        {step === 1 && (
          <div>
            <h2 className="text-lg font-semibold text-ink-900">When do you need this?</h2>
            <p className="mt-1 text-sm text-ink-500">Choose a date and time for {serviceName}.</p>
            <div className="mt-5 max-w-xs">
              <Label htmlFor="scheduledAt">Date & time</Label>
              <Input
                id="scheduledAt"
                type="datetime-local"
                min={new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16)}
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-lg font-semibold text-ink-900">Where should the provider come?</h2>
            <div className="mt-5 space-y-3">
              {addresses.map((a) => (
                <label
                  key={a.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm",
                    addressId === a.id && !showNewAddress ? "border-brand-400 bg-brand-50/40" : "border-ink-200"
                  )}
                >
                  <input
                    type="radio"
                    checked={addressId === a.id && !showNewAddress}
                    onChange={() => {
                      setAddressId(a.id);
                      setShowNewAddress(false);
                    }}
                    className="mt-1"
                  />
                  <MapPin size={16} className="mt-0.5 shrink-0 text-ink-400" />
                  <div>
                    <p className="font-medium text-ink-900">{a.label}</p>
                    <p className="text-ink-500">
                      {a.line1}, {a.locality}, {a.city?.name} {a.pincode}
                    </p>
                  </div>
                </label>
              ))}

              {!showNewAddress && (
                <button
                  onClick={() => setShowNewAddress(true)}
                  className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:underline"
                >
                  <Plus size={15} /> Add a new address
                </button>
              )}

              {showNewAddress && (
                <div className="space-y-3 rounded-xl border border-ink-200 p-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Label</Label>
                      <Input
                        value={newAddress.label}
                        onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>City</Label>
                      <Select
                        value={newAddress.cityId}
                        onChange={(e) => setNewAddress({ ...newAddress, cityId: e.target.value })}
                      >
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
                    <Input
                      value={newAddress.line1}
                      onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
                      placeholder="Flat / house no., building, street"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <Label>Locality</Label>
                      <Input
                        value={newAddress.locality}
                        onChange={(e) => setNewAddress({ ...newAddress, locality: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>PIN code</Label>
                      <Input
                        value={newAddress.pincode}
                        onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>State</Label>
                    <Input value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={saveAddress}
                      disabled={addressSaving || !newAddress.line1 || !newAddress.pincode}
                    >
                      {addressSaving ? "Saving…" : "Save address"}
                    </Button>
                    {addresses.length > 0 && (
                      <Button size="sm" variant="ghost" onClick={() => setShowNewAddress(false)}>
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-lg font-semibold text-ink-900">A few more details</h2>
            <div className="mt-5 space-y-4">
              {fields.map((f) => (
                <div key={f.key}>
                  <Label>
                    {f.label} {f.required && <span className="text-brick-500">*</span>}
                  </Label>
                  {f.type === "select" ? (
                    <Select
                      value={fieldAnswers[f.key] ?? ""}
                      onChange={(e) => setFieldAnswers({ ...fieldAnswers, [f.key]: e.target.value })}
                    >
                      <option value="">Select {f.label.toLowerCase()}</option>
                      {(f.options ?? []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      type={f.type === "number" ? "number" : f.type === "time" ? "time" : "text"}
                      value={fieldAnswers[f.key] ?? ""}
                      onChange={(e) => setFieldAnswers({ ...fieldAnswers, [f.key]: e.target.value })}
                    />
                  )}
                </div>
              ))}
              <div>
                <Label>Instructions for the provider (optional)</Label>
                <Textarea
                  rows={4}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Anything the provider should know — parking, gate code, specific issue, etc."
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-lg font-semibold text-ink-900">Review & confirm</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between border-b border-ink-100 pb-3">
                <span className="text-ink-500">Provider</span>
                <span className="font-medium text-ink-900">{providerName}</span>
              </div>
              <div className="flex justify-between border-b border-ink-100 pb-3">
                <span className="text-ink-500">Service</span>
                <span className="font-medium text-ink-900">{serviceName}</span>
              </div>
              <div className="flex justify-between border-b border-ink-100 pb-3">
                <span className="text-ink-500">Date & time</span>
                <span className="font-medium text-ink-900">
                  {scheduledAt ? new Date(scheduledAt).toLocaleString("en-IN") : "—"}
                </span>
              </div>
              <div className="flex justify-between border-b border-ink-100 pb-3">
                <span className="text-ink-500">Address</span>
                <span className="max-w-[60%] text-right font-medium text-ink-900">
                  {addresses.find((a) => a.id === addressId)?.line1}
                </span>
              </div>
              <div className="flex justify-between pt-1 text-base">
                <span className="font-semibold text-ink-900">
                  {priceType === "QUOTE" ? "Estimated" : "Total"}
                </span>
                <span className="font-semibold text-ink-900">
                  {price !== null ? `${formatINR(price)}${unit ? ` ${unit}` : ""}` : "Quote after request"}
                </span>
              </div>
            </div>
            {priceType === "QUOTE" ? (
              <p className="mt-4 rounded-xl bg-ink-50 px-4 py-3 text-xs text-ink-500">
                This provider will send you a custom quote after reviewing your request. No payment is required now.
              </p>
            ) : (
              <p className="mt-4 rounded-xl bg-ink-50 px-4 py-3 text-xs text-ink-500">
                Payment is captured securely once the provider accepts. You can cancel free of charge before
                acceptance.
              </p>
            )}
          </div>
        )}
      </Card>

      <div className="mt-6 flex justify-between">
        <Button variant="outline" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>
          <ChevronLeft size={16} /> Back
        </Button>
        {step < totalSteps ? (
          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={
              (step === 1 && !canProceedStep1) ||
              (step === 2 && !canProceedStep2) ||
              (step === 3 && !requiredFieldsFilled)
            }
          >
            Continue <ChevronRight size={16} />
          </Button>
        ) : (
          <Button onClick={submitBooking} disabled={submitting}>
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            {priceType === "QUOTE" ? "Send request" : "Confirm booking"}
          </Button>
        )}
      </div>
    </div>
  );
}
