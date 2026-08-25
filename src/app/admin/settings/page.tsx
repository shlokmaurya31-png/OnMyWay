import { Card } from "@/components/ui/card";
import { PhaseNotice } from "@/components/ui/phase-notice";

export default function AdminSettingsPage() {
  const rows = [
    { label: "Payment provider", value: process.env.PAYMENT_PROVIDER ?? "mock" },
    { label: "Notification provider", value: process.env.NOTIFICATION_PROVIDER ?? "console" },
    { label: "Storage provider", value: process.env.STORAGE_PROVIDER ?? "local" },
    { label: "Default commission", value: `${process.env.DEFAULT_PLATFORM_COMMISSION_PCT ?? 15}%` },
    { label: "Default currency", value: process.env.DEFAULT_CURRENCY ?? "INR" },
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink-900">Platform settings</h1>
      <Card className="divide-y divide-ink-100 p-0">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between p-4 text-sm">
            <span className="text-ink-500">{r.label}</span>
            <span className="font-medium text-ink-900">{r.value}</span>
          </div>
        ))}
      </Card>
      <div className="mt-6">
        <PhaseNotice
          title="Admin roles, coupons & promotions UI — Phase 2"
          description="Granular admin roles (Role/Permission tables), coupon management UI, and promotional campaigns are modeled in the schema and ready for a management screen."
        />
      </div>
    </div>
  );
}
