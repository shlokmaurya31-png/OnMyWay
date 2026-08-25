import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { AddressManager } from "@/components/address/address-manager";

export const dynamic = "force-dynamic";

export default async function AddressesPage() {
  const session = await requireRole("CUSTOMER");
  const [addresses, cities] = await Promise.all([
    prisma.address.findMany({
      where: { customerId: session.user.customerId },
      include: { city: true },
      orderBy: { isDefault: "desc" },
    }),
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-ink-900">Addresses</h1>
      <p className="mb-6 text-sm text-ink-500">Manage the addresses providers can be booked to.</p>
      <AddressManager initialAddresses={addresses} cities={cities.map((c) => ({ id: c.id, name: c.name }))} />
    </div>
  );
}
