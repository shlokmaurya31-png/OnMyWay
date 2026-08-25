import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { ServicesManager } from "@/components/provider/services-manager";

export const dynamic = "force-dynamic";

export default async function ProviderServicesPage() {
  const session = await requireRole("PROVIDER");

  const [offered, available] = await Promise.all([
    prisma.providerService.findMany({
      where: { providerId: session.user.providerId },
      include: { service: { include: { category: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.service.findMany({ where: { isActive: true }, include: { category: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-ink-900">Services & pricing</h1>
      <p className="mb-6 text-sm text-ink-500">Choose what you offer and set your own prices.</p>
      <ServicesManager
        offered={offered.map((o) => ({
          id: o.id,
          price: o.price.toString(),
          priceType: o.priceType,
          isActive: o.isActive,
          service: { id: o.service.id, name: o.service.name, unit: o.service.unit, category: { name: o.service.category.name } },
        }))}
        available={available.map((s) => ({
          id: s.id,
          name: s.name,
          priceType: s.priceType,
          basePrice: s.basePrice?.toString() ?? null,
          category: { name: s.category.name },
        }))}
      />
    </div>
  );
}
