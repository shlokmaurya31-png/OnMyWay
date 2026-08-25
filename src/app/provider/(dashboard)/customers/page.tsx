import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProviderCustomersPage() {
  const session = await requireRole("PROVIDER");
  const bookings = await prisma.booking.findMany({
    where: { providerId: session.user.providerId },
    include: { customer: { include: { user: true } } },
  });

  const byCustomer = new Map<string, { name: string; avatar?: string | null; count: number; completed: number }>();
  for (const b of bookings) {
    const existing = byCustomer.get(b.customerId) ?? {
      name: b.customer.user.name,
      avatar: b.customer.user.avatarUrl,
      count: 0,
      completed: 0,
    };
    existing.count += 1;
    if (b.status === "COMPLETED") existing.completed += 1;
    byCustomer.set(b.customerId, existing);
  }
  const customers = Array.from(byCustomer.values()).sort((a, b) => b.count - a.count);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">Customers</h1>
      {customers.length === 0 ? (
        <EmptyState icon={Users} title="No customers yet" description="Customers who book you will show up here." />
      ) : (
        <div className="space-y-3">
          {customers.map((c) => (
            <Card key={c.name} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Avatar name={c.name} src={c.avatar} size={40} />
                <div>
                  <p className="font-medium text-ink-900">{c.name}</p>
                  <p className="text-sm text-ink-500">{c.completed} completed jobs</p>
                </div>
              </div>
              {c.count > 1 && <Badge tone="brand">Repeat customer</Badge>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
