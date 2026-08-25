import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { Card } from "@/components/ui/card";
import { SupportTicketForm } from "@/components/support/support-ticket-form";
import { Badge } from "@/components/ui/badge";
import { formatShortDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statusTone = { OPEN: "warning", IN_PROGRESS: "info", RESOLVED: "success", CLOSED: "neutral" } as const;

export default async function SupportPage() {
  const session = await requireRole("CUSTOMER");
  const tickets = await prisma.supportTicket.findMany({
    where: { customerId: session.user.customerId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-ink-900">Support</h1>
      <p className="mb-6 text-sm text-ink-500">Raise a ticket and our team will get back to you.</p>

      <SupportTicketForm />

      {tickets.length > 0 && (
        <div className="mt-8 space-y-3">
          <p className="text-sm font-semibold text-ink-900">Your tickets</p>
          {tickets.map((t) => (
            <Card key={t.id} className="flex items-center justify-between p-4">
              <div>
                <p className="text-xs text-ink-400">#{t.ticketNumber}</p>
                <p className="font-medium text-ink-900">{t.subject}</p>
                <p className="text-xs text-ink-400">{formatShortDate(t.createdAt)}</p>
              </div>
              <Badge tone={statusTone[t.status]}>{t.status.replace("_", " ")}</Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
