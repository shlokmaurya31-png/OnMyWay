import { ShieldCheck, BadgeCheck, Lock, Headphones } from "lucide-react";
import { VerifiedStamp } from "@/components/ui/verified-stamp";

const points = [
  { icon: BadgeCheck, title: "KYC-verified providers", body: "Every provider goes through identity and background verification before they can accept jobs." },
  { icon: ShieldCheck, title: "Ratings you can trust", body: "Reviews are only generated from completed, verified bookings — no fake ratings." },
  { icon: Lock, title: "Secure payments", body: "Encrypted transactions, transparent pricing, and easy refunds when something goes wrong." },
  { icon: Headphones, title: "Real support", body: "Raise a ticket or a dispute any time — a real team resolves it, not a bot loop." },
];

export function TrustSection() {
  return (
    <section id="trust" className="bg-ink-950 py-20 text-white">
      <div className="container grid gap-12 lg:grid-cols-[minmax(0,340px)_1fr] lg:items-start">
        <div>
          <VerifiedStamp size={84} className="text-marigold-400" />
          <p className="mt-6 font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-marigold-400">
            Why families trust OnMyWay
          </p>
          <h2 className="mt-2 max-w-sm text-3xl font-medium tracking-tight">
            Trustworthy enough to let into your home.
          </h2>
        </div>
        <div className="grid gap-x-8 gap-y-7 border-t border-white/10 pt-8 sm:grid-cols-2">
          {points.map((p) => (
            <div key={p.title} className="flex gap-3.5">
              <p.icon size={19} className="mt-0.5 shrink-0 text-brand-400" />
              <div>
                <p className="font-medium">{p.title}</p>
                <p className="mt-1 text-sm text-white/55">{p.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
