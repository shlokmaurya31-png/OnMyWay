"use client";

import { useRouter, usePathname } from "next/navigation";
import { Select } from "@/components/ui/input";

export function SortSelect({ current }: { current: Record<string, string | undefined> }) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Select
      defaultValue={current.sort ?? "relevance"}
      className="w-48"
      onChange={(e) => {
        const params = new URLSearchParams(current as Record<string, string>);
        params.set("sort", e.target.value);
        router.push(`${pathname}?${params.toString()}`);
      }}
    >
      <option value="relevance">Most relevant</option>
      <option value="rating">Highest rated</option>
      <option value="price_low">Price: low to high</option>
      <option value="price_high">Price: high to low</option>
    </Select>
  );
}
