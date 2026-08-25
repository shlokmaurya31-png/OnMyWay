import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { kycSubmitSchema } from "@/lib/validations/booking";
import { encryptField, lastFour } from "@/lib/security/encryption";
import { notify } from "@/lib/notifications";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user?.providerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = kycSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const data = parsed.data;

  await prisma.$transaction([
    prisma.kYC.upsert({
      where: { providerId: session.user.providerId },
      create: {
        providerId: session.user.providerId,
        status: "UNDER_REVIEW",
        legalName: data.legalName,
        idType: data.idType,
        idNumberEnc: encryptField(data.idNumber),
        idNumberLast4: lastFour(data.idNumber),
      },
      update: {
        status: "UNDER_REVIEW",
        legalName: data.legalName,
        idType: data.idType,
        idNumberEnc: encryptField(data.idNumber),
        idNumberLast4: lastFour(data.idNumber),
        submittedAt: new Date(),
        rejectionReason: null,
      },
    }),
    prisma.provider.update({
      where: { id: session.user.providerId },
      data: {
        kycStatus: "UNDER_REVIEW",
        bankAccountName: data.bankAccountName,
        bankAccountNumberEnc: encryptField(data.bankAccountNumber),
        bankIfsc: data.bankIfsc,
      },
    }),
  ]);

  const provider = await prisma.provider.findUnique({ where: { id: session.user.providerId }, include: { user: true } });
  if (provider) {
    await notify({
      userId: provider.user.id,
      type: "KYC",
      title: "KYC submitted for review",
      body: "We'll review your documents within 24-48 hours.",
    });
  }

  return NextResponse.json({ success: true });
}
