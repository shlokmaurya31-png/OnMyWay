import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ButtonLink } from "@/components/ui/button";
import { UserMenu } from "@/components/layout/user-menu";

export async function Navbar() {
  const session = await getServerSession(authOptions);

  const dashboardHref = session
    ? session.user.role === "PROVIDER"
      ? "/provider"
      : session.user.role === "ADMIN"
      ? "/admin"
      : "/customer"
    : null;

  return (
    <header className="sticky top-0 z-40 border-b border-paper-rule bg-paper-100/90 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-[3px] bg-brand-600 font-display text-sm italic text-white">
            O
          </span>
          <span className="font-display text-lg font-medium tracking-tight text-ink-900">OnMyWay</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-ink-600 md:flex">
          <Link href="/services" className="border-b border-transparent pb-0.5 hover:border-brand-600 hover:text-ink-900">
            Explore services
          </Link>
          <Link href="/provider/signup" className="border-b border-transparent pb-0.5 hover:border-brand-600 hover:text-ink-900">
            Become a provider
          </Link>
          <Link href="/#how-it-works" className="border-b border-transparent pb-0.5 hover:border-brand-600 hover:text-ink-900">
            How it works
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {session ? (
            <UserMenu name={session.user.name ?? "Account"} dashboardHref={dashboardHref!} />
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="sm">
                Log in
              </ButtonLink>
              <ButtonLink href="/signup" variant="primary" size="sm" className="rounded-[3px]">
                Sign up
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
