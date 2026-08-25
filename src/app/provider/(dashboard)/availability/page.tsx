import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { AvailabilityEditor } from "@/components/provider/availability-editor";

export const dynamic = "force-dynamic";

export default async function ProviderAvailabilityPage() {
  const session = await requireRole("PROVIDER");
  const slots = await prisma.providerAvailability.findMany({ where: { providerId: session.user.providerId } });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-ink-900">Availability</h1>
      <p className="mb-6 text-sm text-ink-500">Set the hours customers can book you for.</p>
      <AvailabilityEditor
        initial={slots.map((s) => ({ dayOfWeek: s.dayOfWeek, isActive: s.isActive, startTime: s.startTime, endTime: s.endTime }))}
      />
    </div>
  );
}
