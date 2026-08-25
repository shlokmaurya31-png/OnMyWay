import { Search, CalendarCheck, ShieldCheck, Repeat } from "lucide-react";

const steps = [
  { icon: Search, title: "Search what you need", body: "From AC repair to a weekend math tutor — describe it, we'll match it." },
  { icon: ShieldCheck, title: "Pick a verified provider", body: "Compare ratings, pricing, and KYC-verified profiles near you." },
  { icon: CalendarCheck, title: "Book in a few taps", body: "Choose a slot, add your address, confirm — pay securely online." },
  { icon: Repeat, title: "Make it recurring", body: "Turn any service into a subscription — tutors, maids, newspapers, and more." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-paper-rule bg-paper-100">
      <div className="container py-20">
        <div className="mb-4 max-w-xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-brand-600">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-medium tracking-tight text-ink-900">
            From &ldquo;I need help with this&rdquo; to done — in one platform.
          </h2>
        </div>
        <div className="mt-8 divide-y divide-paper-rule border-t border-paper-rule">
          {steps.map((s, i) => (
            <div key={s.title} className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:gap-8">
              <span className="font-display text-3xl font-medium text-ink-200 sm:w-14">{i + 1}</span>
              <s.icon size={20} className="shrink-0 text-brand-600" />
              <div className="sm:flex sm:flex-1 sm:items-baseline sm:gap-6">
                <p className="font-medium text-ink-900 sm:w-64 sm:shrink-0">{s.title}</p>
                <p className="text-sm text-ink-500">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
