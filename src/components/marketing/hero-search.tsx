"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

const suggestions = ["AC repair", "Math tutor", "Electrician", "Newspaper delivery", "Home deep cleaning", "Salon at home"];
const cities = ["Delhi NCR", "Mumbai", "Bangalore", "Hyderabad", "Chennai", "Pune", "Kolkata", "Ahmedabad"];

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");

  function search(q?: string) {
    const params = new URLSearchParams();
    if (q ?? query) params.set("query", q ?? query);
    if (city) params.set("city", city);
    router.push(`/services?${params.toString()}`);
  }

  return (
    <div className="w-full max-w-xl">
      {/* An entry slip, not a floating pill — filled out like a household service request. */}
      <div className="rounded-[3px] border border-ink-900/15 bg-paper-50 shadow-stamp">
        <div className="flex items-center justify-between border-b border-paper-rule px-4 py-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-ink-500">
            Service request
          </span>
          <span className="font-mono text-[11px] text-ink-400">No. 01</span>
        </div>
        <div className="flex flex-col sm:flex-row">
          <label className="flex-1 border-b border-paper-rule px-4 py-3.5 sm:border-b-0 sm:border-r">
            <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-ink-400">
              What do you need
            </span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && search()}
              placeholder="AC repair, math tutor…"
              className="mt-0.5 w-full bg-transparent text-[15px] text-ink-900 outline-none placeholder:text-ink-400"
            />
          </label>
          <label className="flex-1 px-4 py-3.5 sm:w-48 sm:flex-none">
            <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-ink-400">Location</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-0.5 w-full bg-transparent text-[15px] text-ink-900 outline-none"
            >
              <option value="">Choose a city</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          onClick={() => search()}
          className="flex w-full items-center justify-center gap-2 border-t border-paper-rule bg-brand-600 py-3.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
        >
          Find a service <ArrowRight size={15} />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-ink-400">Popular</span>
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => {
              setQuery(s);
              search(s);
            }}
            className="text-xs font-medium text-ink-600 underline decoration-paper-rule decoration-2 underline-offset-4 hover:text-brand-600 hover:decoration-brand-300"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
