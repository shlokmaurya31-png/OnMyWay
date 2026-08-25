import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { z } from "zod";

const daySchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  isActive: z.boolean(),
  startTime: z.string(),
  endTime: z.string(),
});
const schema = z.object({ days: z.array(daySchema) });

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session?.user?.providerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  await prisma.$transaction([
    prisma.providerAvailability.deleteMany({ where: { providerId: session.user.providerId } }),
    prisma.providerAvailability.createMany({
      data: parsed.data.days
        .filter((d) => d.isActive)
        .map((d) => ({
          providerId: session.user.providerId!,
          dayOfWeek: d.dayOfWeek,
          startTime: d.startTime,
          endTime: d.endTime,
          isActive: true,
        })),
    }),
  ]);

  return NextResponse.json({ success: true });
}
