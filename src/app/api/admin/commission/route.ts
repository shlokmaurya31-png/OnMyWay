import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { z } from "zod";

const schema = z.object({
  scope: z.enum(["GLOBAL", "CATEGORY", "PROVIDER", "PROMOTIONAL"]),
  categoryId: z.string().optional(),
  providerId: z.string().optional(),
  percentage: z.coerce.number().min(0).max(100),
  description: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user || session.user.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  // Deactivate prior rules in the same scope so precedence resolution stays unambiguous.
  await prisma.commission.updateMany({
    where: {
      scope: parsed.data.scope,
      categoryId: parsed.data.categoryId ?? null,
      providerId: parsed.data.providerId ?? null,
    },
    data: { isActive: false },
  });

  const commission = await prisma.commission.create({
    data: {
      scope: parsed.data.scope,
      categoryId: parsed.data.categoryId,
      providerId: parsed.data.providerId,
      percentage: parsed.data.percentage,
      description: parsed.data.description,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: session.user.id,
      action: "commission.update",
      entityType: "Commission",
      entityId: commission.id,
      metadata: { scope: parsed.data.scope, percentage: parsed.data.percentage },
    },
  });

  return NextResponse.json({ success: true, commission });
}
