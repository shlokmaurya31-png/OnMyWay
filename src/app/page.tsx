import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { HeroSearch } from "@/components/marketing/hero-search";
import { CategoryGrid } from "@/components/marketing/category-grid";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { TrustSection } from "@/components/marketing/trust-section";
import { ButtonLink } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export const revalidate = 60;

export default async function HomePage() {
  const categories = await prisma.serviceCategory.findMany({
    where: { isActive: true, parentId: null },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { services: true } } },
    take: 12,
  });

  return (
    <>
      <Navbar />
      <main>
        <section className="relative overflow-hidden bg-paper-100 bg-ledger">
          <div className="container flex flex-col items-start py-20 md:py-28">
            <span className="mb-5 inline-flex items-center gap-2 border-b-2 border-marigold-500 pb-1 font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-ink-600">
              Est. 2026 · Now open in 8 Indian cities
            </span>
            <h1 className="max-w-2xl font-display text-4xl font-medium leading-[1.08] tracking-tight text-ink-900 sm:text-6xl">
              Everything your home needs, <em className="text-brand-600">in one place.</em>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-600">
              Book verified plumbers, electricians, tutors, cleaners, maids, and 100+ other household services —
              one-off or recurring, all from a single account.
            </p>
            <div className="mt-9">
              <HeroSearch />
            </div>
          </div>
        </section>

        <section className="container py-16">
          <div className="mb-8 flex items-end justify-between border-b border-paper-rule pb-5">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-brand-600">
                The index
              </p>
              <h2 className="mt-2 text-2xl font-medium tracking-tight text-ink-900">Browse by what you need</h2>
            </div>
            <ButtonLink href="/services" variant="ghost" size="sm" className="hidden sm:inline-flex">
              View all services <ArrowRight size={15} />
            </ButtonLink>
          </div>
          <CategoryGrid
            categories={categories.map((c) => ({
              id: c.id,
              name: c.name,
              slug: c.slug,
              icon: c.icon,
              serviceCount: c._count.services,
            }))}
          />
        </section>

        <HowItWorks />
        <TrustSection />

        <section className="container py-20">
          <div className="flex flex-col items-center justify-between gap-6 border-t-2 border-marigold-500 bg-ink-900 px-8 py-12 text-center sm:flex-row sm:text-left">
            <div>
              <h3 className="text-2xl font-medium text-white">Have a skill? Start earning on OnMyWay.</h3>
              <p className="mt-2 max-w-md text-white/60">
                Set your own prices, choose your service area, and get paid for jobs — from plumbing to tutoring.
              </p>
            </div>
            <ButtonLink href="/provider/signup" variant="primary" size="lg" className="shrink-0 rounded-[3px]">
              Become a provider <ArrowRight size={16} />
            </ButtonLink>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
