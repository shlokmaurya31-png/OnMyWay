import Link from "next/link";

const columns = [
  {
    title: "Services",
    links: [
      { label: "Home services", href: "/services?category=home" },
      { label: "Education & tutors", href: "/services?category=education" },
      { label: "Daily needs", href: "/services?category=daily" },
      { label: "Personal care", href: "/services?category=personal" },
    ],
  },
  {
    title: "OnMyWay",
    links: [
      { label: "Become a provider", href: "/provider/signup" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Trust & safety", href: "/#trust" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help center", href: "/customer/support" },
      { label: "Contact us", href: "/customer/support" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-paper-rule bg-paper-100">
      <div className="container grid grid-cols-2 gap-8 py-14 md:grid-cols-5">
        <div className="col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-[3px] bg-brand-600 font-display text-sm italic text-white">
              O
            </span>
            <span className="font-display text-lg font-medium text-ink-900">OnMyWay</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-ink-500">
            Manage everything your household needs — home repairs, education, daily deliveries, house help, and
            personal care — from one platform, built for India.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-ink-400">{col.title}</p>
            <ul className="mt-3 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-ink-600 hover:text-brand-600">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-paper-rule py-5">
        <p className="container font-mono text-xs text-ink-400">
          © {new Date().getFullYear()} OnMyWay Technologies Pvt. Ltd. Built for the Indian household.
        </p>
      </div>
    </footer>
  );
}
