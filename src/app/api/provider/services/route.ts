import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { z } from "zod";

const schema = z.object({
  serviceId: z.string().min(1),
  price: z.coerce.number().positive(),
  priceType: z.enum(["FIXED", "HOURLY", "PER_VISIT", "QUOTE"]),
  description: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user?.providerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });

  const existing = await prisma.providerService.findUnique({
    where: { providerId_serviceId: { providerId: session.user.providerId, serviceId: parsed.data.serviceId } },
  });
  if (existing) {
    return NextResponse.json({ error: "You already offer this service" }, { status: 409 });
  }

  const providerService = await prisma.providerService.create({
    data: { ...parsed.data, providerId: session.user.providerId },
    include: { service: { include: { category: true } } },
  });

  return NextResponse.json({ success: true, providerService });
}
