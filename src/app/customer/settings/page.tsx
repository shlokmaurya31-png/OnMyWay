import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { PhaseNotice } from "@/components/ui/phase-notice";

export const dynamic = "force-dynamic";

export default async function CustomerSettingsPage() {
  const session = await requireRole("CUSTOMER");
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">Profile & settings</h1>

      <Card className="p-6">
        <div className="flex items-center gap-4">
          <Avatar name={user.name} src={user.avatarUrl} size={64} />
          <div>
            <p className="text-lg font-semibold text-ink-900">{user.name}</p>
            <p className="text-sm text-ink-500">{user.email}</p>
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-ink-100 pt-5 text-sm">
          <div>
            <dt className="text-ink-400">Mobile</dt>
            <dd className="mt-0.5 font-medium text-ink-800">{user.phone ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-ink-400">Member since</dt>
            <dd className="mt-0.5 font-medium text-ink-800">
              {new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(user.createdAt)}
            </dd>
          </div>
        </dl>
      </Card>

      <div className="mt-6">
        <PhaseNotice
          title="Edit profile, notification preferences & household members — Phase 2"
          description="Inline profile editing, password change, notification toggles, and household member management (the Household/HouseholdMember data model already supports multi-user families) ship in Phase 2."
        />
      </div>
    </div>
  );
}
