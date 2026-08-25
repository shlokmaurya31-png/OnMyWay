import { prisma } from "@/lib/prisma";
import { CategoryManager } from "@/components/admin/category-manager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.serviceCategory.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { services: true } } },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-ink-900">Service categories</h1>
      <p className="mb-6 text-sm text-ink-500">
        Categories power the homepage grid and search filters. New categories need no code changes.
      </p>
      <CategoryManager
        categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, isActive: c.isActive, serviceCount: c._count.services }))}
      />
    </div>
  );
}
