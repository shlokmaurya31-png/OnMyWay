"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface DaySlot {
  dayOfWeek: number;
  isActive: boolean;
  startTime: string;
  endTime: string;
}

export function AvailabilityEditor({ initial }: { initial: DaySlot[] }) {
  const router = useRouter();
  const [days, setDays] = useState<DaySlot[]>(
    Array.from({ length: 7 }, (_, i) => initial.find((d) => d.dayOfWeek === i) ?? { dayOfWeek: i, isActive: false, startTime: "09:00", endTime: "18:00" })
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function update(i: number, patch: Partial<DaySlot>) {
    setDays((prev) => prev.map((d, idx) => (idx === i ? { ...d, ...patch } : d)));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    await fetch("/api/provider/availability", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ days }),
    });
    setSaving(false);
    setSaved(true);
    router.refresh();
  }

  return (
    <Card className="divide-y divide-ink-100 p-0">
      {days.map((d, i) => (
        <div key={d.dayOfWeek} className="flex flex-wrap items-center gap-4 p-4">
          <label className="flex w-36 items-center gap-2 text-sm font-medium text-ink-800">
            <input
              type="checkbox"
              checked={d.isActive}
              onChange={(e) => update(i, { isActive: e.target.checked })}
              className="h-4 w-4 rounded border-ink-300 text-brand-600"
            />
            {DAYS[d.dayOfWeek]}
          </label>
          <input
            type="time"
            value={d.startTime}
            disabled={!d.isActive}
            onChange={(e) => update(i, { startTime: e.target.value })}
            className="h-9 rounded-lg border border-ink-200 px-2 text-sm disabled:opacity-40"
          />
          <span className="text-ink-300">to</span>
          <input
            type="time"
            value={d.endTime}
            disabled={!d.isActive}
            onChange={(e) => update(i, { endTime: e.target.value })}
            className="h-9 rounded-lg border border-ink-200 px-2 text-sm disabled:opacity-40"
          />
        </div>
      ))}
      <div className="flex items-center gap-3 p-4">
        <Button size="sm" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save availability"}
        </Button>
        {saved && <span className="text-sm text-ledger-600">Saved</span>}
      </div>
    </Card>
  );
}
