import { prisma } from "@/lib/prisma";
import { CommissionManager } from "@/components/admin/commission-manager";

export const dynamic = "force-dynamic";

export default async function AdminCommissionPage() {
  const [rules, categories] = await Promise.all([
    prisma.commission.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.serviceCategory.findMany({ where: { parentId: null }, orderBy: { name: "asc" } }),
  ]);

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-ink-900">Commission</h1>
      <p className="mb-6 text-sm text-ink-500">
        Precedence: provider-specific &gt; category-specific &gt; global. Nothing is hard-coded in the app.
      </p>
      <CommissionManager
        rules={rules.map((r) => ({
          id: r.id,
          scope: r.scope,
          percentage: r.percentage.toString(),
          isActive: r.isActive,
          categoryName: r.categoryId ? categoryMap.get(r.categoryId) : null,
          providerName: r.providerId,
        }))}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      />
    </div>
  );
}
