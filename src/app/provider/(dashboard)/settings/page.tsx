import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { PhaseNotice } from "@/components/ui/phase-notice";

export const dynamic = "force-dynamic";

export default async function ProviderSettingsPage() {
  const session = await requireRole("PROVIDER");
  const provider = await prisma.provider.findUnique({
    where: { id: session.user.providerId },
    include: { user: true, city: true },
  });
  if (!provider) return null;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">Profile & settings</h1>

      <Card className="p-6">
        <div className="flex items-center gap-4">
          <Avatar name={provider.businessName || provider.user.name} src={provider.user.avatarUrl} size={64} />
          <div>
            <p className="text-lg font-semibold text-ink-900">{provider.businessName || provider.user.name}</p>
            <p className="text-sm text-ink-500">{provider.user.email}</p>
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-ink-100 pt-5 text-sm">
          <div>
            <dt className="text-ink-400">Mobile</dt>
            <dd className="mt-0.5 font-medium text-ink-800">{provider.user.phone ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-ink-400">City</dt>
            <dd className="mt-0.5 font-medium text-ink-800">{provider.city?.name ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-ink-400">Experience</dt>
            <dd className="mt-0.5 font-medium text-ink-800">{provider.experienceYears} years</dd>
          </div>
          <div>
            <dt className="text-ink-400">Availability status</dt>
            <dd className="mt-0.5">
              <Badge tone={provider.isAvailable ? "success" : "neutral"}>
                {provider.isAvailable ? "Accepting jobs" : "Not accepting jobs"}
              </Badge>
            </dd>
          </div>
        </dl>
      </Card>

      <div className="mt-6">
        <PhaseNotice
          title="Edit bio, portfolio photos & languages — Phase 2"
          description="Full profile editing (bio, work portfolio uploads, languages, qualifications, toggling job availability) is next. The Document and Provider.languages/qualifications fields are already in the schema."
        />
      </div>
    </div>
  );
}
