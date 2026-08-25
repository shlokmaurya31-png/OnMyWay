import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { notify } from "@/lib/notifications";
import { z } from "zod";

const schema = z.object({ action: z.enum(["approve", "reject"]), reason: z.string().max(500).optional() });

export async function PATCH(req: Request, { params }: { params: { providerId: string } }) {
  const session = await getSession();
  if (!session?.user || session.user.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const kyc = await prisma.kYC.findUnique({ where: { providerId: params.providerId } });
  if (!kyc) return NextResponse.json({ error: "KYC submission not found" }, { status: 404 });

  const status = parsed.data.action === "approve" ? "VERIFIED" : "REJECTED";

  await prisma.$transaction([
    prisma.kYC.update({
      where: { providerId: params.providerId },
      data: {
        status,
        reviewedAt: new Date(),
        reviewedByAdminId: session.user.adminId,
        rejectionReason: parsed.data.action === "reject" ? parsed.data.reason ?? "Documents did not meet requirements" : null,
      },
    }),
    prisma.provider.update({ where: { id: params.providerId }, data: { kycStatus: status } }),
    prisma.auditLog.create({
      data: {
        actorUserId: session.user.id,
        action: `kyc.${parsed.data.action}`,
        entityType: "Provider",
        entityId: params.providerId,
        metadata: { reason: parsed.data.reason ?? null },
      },
    }),
  ]);

  const provider = await prisma.provider.findUnique({ where: { id: params.providerId }, include: { user: true } });
  if (provider) {
    await notify({
      userId: provider.user.id,
      type: "KYC",
      title: status === "VERIFIED" ? "You're verified!" : "KYC submission rejected",
      body:
        status === "VERIFIED"
          ? "Your profile now shows a verified badge to customers."
          : parsed.data.reason ?? "Please resubmit with corrected documents.",
    });
  }

  return NextResponse.json({ success: true });
}
