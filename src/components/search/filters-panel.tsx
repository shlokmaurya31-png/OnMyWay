"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Select, Label } from "@/components/ui/input";
import type { DynamicFieldDef } from "@/lib/dynamic-fields";

export function FiltersPanel({
  current,
  cities,
  categories,
  filterableFields,
}: {
  current: Record<string, string | undefined>;
  cities: { name: string }[];
  categories: { name: string; slug: string }[];
  filterableFields: DynamicFieldDef[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  function update(patch: Record<string, string | undefined>) {
    const params = new URLSearchParams(current as Record<string, string>);
    for (const [k, v] of Object.entries(patch)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  }

  const activeCount = Object.entries(current).filter(
    ([k, v]) => v && !["query", "sort"].includes(k)
  ).length;

  const Fields = (
    <div className="space-y-5">
      <div>
        <Label>Category</Label>
        <Select value={current.category ?? ""} onChange={(e) => update({ category: e.target.value || undefined })}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label>City</Label>
        <Select value={current.city ?? ""} onChange={(e) => update({ city: e.target.value || undefined })}>
          <option value="">Any city</option>
          {cities.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label>Price range (₹)</Label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            defaultValue={current.minPrice}
            onBlur={(e) => update({ minPrice: e.target.value || undefined })}
            className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm outline-none focus:border-brand-500"
          />
          <span className="text-ink-300">–</span>
          <input
            type="number"
            placeholder="Max"
            defaultValue={current.maxPrice}
            onBlur={(e) => update({ maxPrice: e.target.value || undefined })}
            className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm outline-none focus:border-brand-500"
          />
        </div>
      </div>
      <div>
        <Label>Minimum rating</Label>
        <Select value={current.minRating ?? ""} onChange={(e) => update({ minRating: e.target.value || undefined })}>
          <option value="">Any rating</option>
          <option value="4.5">4.5+</option>
          <option value="4">4.0+</option>
          <option value="3.5">3.5+</option>
        </Select>
      </div>
      <label className="flex items-center gap-2 text-sm text-ink-700">
        <input
          type="checkbox"
          checked={current.verifiedOnly === "true"}
          onChange={(e) => update({ verifiedOnly: e.target.checked ? "true" : undefined })}
          className="h-4 w-4 rounded border-ink-300 text-brand-600"
        />
        KYC-verified providers only
      </label>

      {filterableFields.length > 0 && (
        <div className="space-y-5 border-t border-ink-100 pt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Service details</p>
          {filterableFields.map((f) => (
            <div key={f.key}>
              <Label>{f.label}</Label>
              <Select
                value={current[`attr_${f.key}`] ?? ""}
                onChange={(e) => update({ [`attr_${f.key}`]: e.target.value || undefined })}
              >
                <option value="">Any</option>
                {(f.options ?? []).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </Select>
            </div>
          ))}
        </div>
      )}

      {activeCount > 0 && (
        <button
          onClick={() =>
            update(
              Object.fromEntries(Object.keys(current).map((k) => [k, undefined])) as Record<string, undefined>
            )
          }
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="mb-4 flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-4 py-2 text-sm font-medium lg:hidden"
      >
        <SlidersHorizontal size={15} /> Filters {activeCount > 0 && `(${activeCount})`}
      </button>

      <div className="hidden lg:block">{Fields}</div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-80 overflow-y-auto bg-white p-5 shadow-pop">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-semibold text-ink-900">Filters</p>
              <button onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </div>
            {Fields}
          </div>
        </div>
      )}
    </>
  );
}
