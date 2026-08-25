import Link from "next/link";

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper-100 bg-ledger px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-[3px] bg-brand-600 font-display text-sm italic text-white">
            O
          </span>
          <span className="font-display text-lg font-medium text-ink-900">OnMyWay</span>
        </Link>
        <div className="rounded-[3px] border border-ink-900/15 bg-paper-50 p-8 shadow-stamp">
          <h1 className="font-display text-xl font-medium text-ink-900">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <div className="mt-6 text-center text-sm text-ink-500">{footer}</div>}
      </div>
    </div>
  );
}
