import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { FiltersPanel } from "@/components/search/filters-panel";
import { ProviderResultCard } from "@/components/search/provider-result-card";
import { SortSelect } from "@/components/search/sort-select";
import { EmptyState } from "@/components/ui/empty-state";
import { searchProviderServices, getAllCities, getAllCategories } from "@/lib/search";
import { SearchX } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const [{ results, category, filterableFields }, cities, categories] = await Promise.all([
    searchProviderServices(searchParams),
    getAllCities(),
    getAllCategories(),
  ]);

  return (
    <>
      <Navbar />
      <main className="container py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-ink-900">
            {category ? category.name : searchParams.query ? `Results for "${searchParams.query}"` : "All services"}
          </h1>
          <p className="mt-1 text-sm text-ink-500">{results.length} providers found</p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
          <aside>
            <FiltersPanel
              current={searchParams}
              cities={cities}
              categories={categories}
              filterableFields={filterableFields}
            />
          </aside>

          <div>
            <div className="mb-4 flex justify-end">
              <SortSelect current={searchParams} />
            </div>

            {results.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No providers match those filters"
                description="Try widening your price range, choosing a different city, or clearing a filter."
              />
            ) : (
              <div className="space-y-4">
                {results.map((r) => (
                  <ProviderResultCard
                    key={r.id}
                    data={{
                      providerServiceId: r.id,
                      providerId: r.providerId,
                      providerName: r.provider.businessName || r.provider.user.name,
                      avatarUrl: r.provider.user.avatarUrl,
                      verified: r.provider.kycStatus === "VERIFIED",
                      ratingAvg: Number(r.provider.ratingAvg),
                      ratingCount: r.provider.ratingCount,
                      completedJobs: r.provider.completedJobs,
                      cityName: r.provider.city?.name,
                      serviceName: r.service.name,
                      categoryName: r.service.category.name,
                      price: Number(r.price),
                      priceType: r.priceType,
                      unit: r.service.unit,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
