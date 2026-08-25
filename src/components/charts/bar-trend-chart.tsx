"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

export function BarTrendChart({ data, dataKey = "value" }: { data: { label: string; value: number }[]; dataKey?: string }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd3c2" />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#566473", fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: "#566473", fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ borderRadius: 3, border: "1px solid #cbd3c2", fontSize: 13, fontFamily: "var(--font-sans)" }}
          formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, "Amount"]}
        />
        <Bar dataKey={dataKey} fill="#4a2e73" radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
