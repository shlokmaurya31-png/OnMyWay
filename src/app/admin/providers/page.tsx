import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { KycStatusBadge } from "@/components/ui/status-badge";
import { Rating } from "@/components/ui/rating";

export const dynamic = "force-dynamic";

export default async function AdminProvidersPage() {
  const providers = await prisma.provider.findMany({
    include: { user: true, city: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">Providers ({providers.length})</h1>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-400">
            <tr>
              <th className="px-5 py-3 font-medium">Provider</th>
              <th className="px-5 py-3 font-medium">City</th>
              <th className="px-5 py-3 font-medium">Rating</th>
              <th className="px-5 py-3 font-medium">Jobs</th>
              <th className="px-5 py-3 font-medium">KYC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {providers.map((p) => (
              <tr key={p.id}>
                <td className="flex items-center gap-2.5 px-5 py-3">
                  <Avatar name={p.businessName || p.user.name} size={28} />
                  {p.businessName || p.user.name}
                </td>
                <td className="px-5 py-3 text-ink-500">{p.city?.name ?? "—"}</td>
                <td className="px-5 py-3">
                  <Rating value={Number(p.ratingAvg)} count={p.ratingCount} />
                </td>
                <td className="px-5 py-3">{p.completedJobs}</td>
                <td className="px-5 py-3">
                  <KycStatusBadge status={p.kycStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
