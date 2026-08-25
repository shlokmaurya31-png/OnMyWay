import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { parseFieldsSchema } from "@/lib/dynamic-fields";

export interface SearchParams {
  query?: string;
  category?: string; // category slug
  city?: string;
  minPrice?: string;
  maxPrice?: string;
  minRating?: string;
  verifiedOnly?: string;
  sort?: "relevance" | "rating" | "price_low" | "price_high";
  // dynamic attribute filters come through as attr_<key>=value
  [key: `attr_${string}`]: string | undefined;
}

export async function searchProviderServices(params: SearchParams) {
  const where: Prisma.ProviderServiceWhereInput = {
    isActive: true,
    service: { isActive: true },
  };

  const andConditions: Prisma.ProviderServiceWhereInput[] = [];

  if (params.query) {
    andConditions.push({
      OR: [
        { service: { name: { contains: params.query, mode: "insensitive" } } },
        { service: { category: { name: { contains: params.query, mode: "insensitive" } } } },
        { provider: { businessName: { contains: params.query, mode: "insensitive" } } },
        { provider: { user: { name: { contains: params.query, mode: "insensitive" } } } },
      ],
    });
  }

  let category: Awaited<ReturnType<typeof prisma.serviceCategory.findUnique>> | null = null;
  if (params.category) {
    category = await prisma.serviceCategory.findUnique({ where: { slug: params.category } });
    if (category) {
      andConditions.push({
        service: { categoryId: category.id },
      });
    }
  }

  if (params.city) {
    andConditions.push({ provider: { city: { name: params.city } } });
  }

  if (params.minPrice) {
    andConditions.push({ price: { gte: Number(params.minPrice) } });
  }
  if (params.maxPrice) {
    andConditions.push({ price: { lte: Number(params.maxPrice) } });
  }
  if (params.minRating) {
    andConditions.push({ provider: { ratingAvg: { gte: Number(params.minRating) } } });
  }
  if (params.verifiedOnly === "true") {
    andConditions.push({ provider: { kycStatus: "VERIFIED" } });
  }

  // Dynamic category-specific attribute filters (e.g. attr_class=10)
  for (const [key, value] of Object.entries(params)) {
    if (!key.startsWith("attr_") || !value) continue;
    const fieldKey = key.replace("attr_", "");
    andConditions.push({
      attributes: { path: [fieldKey], array_contains: value },
    });
  }

  if (andConditions.length) where.AND = andConditions;

  const orderBy: Prisma.ProviderServiceOrderByWithRelationInput =
    params.sort === "price_low"
      ? { price: "asc" }
      : params.sort === "price_high"
      ? { price: "desc" }
      : params.sort === "rating"
      ? { provider: { ratingAvg: "desc" } }
      : { provider: { ratingAvg: "desc" } }; // relevance falls back to rating-desc for now

  const results = await prisma.providerService.findMany({
    where,
    orderBy,
    take: 40,
    include: {
      provider: { include: { user: true, city: true } },
      service: { include: { category: true } },
    },
  });

  const filterableFields = category ? await getFilterableFieldsForCategory(category.id) : [];

  return { results, category, filterableFields };
}

async function getFilterableFieldsForCategory(categoryId: string) {
  const services = await prisma.service.findMany({ where: { categoryId }, select: { fieldsSchema: true } });
  const map = new Map<string, ReturnType<typeof parseFieldsSchema>[number]>();
  for (const s of services) {
    for (const field of parseFieldsSchema(s.fieldsSchema)) {
      if (field.filterable) map.set(field.key, field);
    }
  }
  return Array.from(map.values());
}

export async function getAllCities() {
  return prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
}

export async function getAllCategories() {
  return prisma.serviceCategory.findMany({ where: { isActive: true, parentId: null }, orderBy: { sortOrder: "asc" } });
}
