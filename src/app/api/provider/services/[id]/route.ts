import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { z } from "zod";

const schema = z.object({
  price: z.coerce.number().positive().optional(),
  isActive: z.boolean().optional(),
  description: z.string().max(500).optional(),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.user?.providerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const existing = await prisma.providerService.findUnique({ where: { id: params.id } });
  if (!existing || existing.providerId !== session.user.providerId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const updated = await prisma.providerService.update({ where: { id: params.id }, data: parsed.data });
  return NextResponse.json({ success: true, providerService: updated });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.user?.providerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const existing = await prisma.providerService.findUnique({ where: { id: params.id } });
  if (!existing || existing.providerId !== session.user.providerId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.providerService.update({ where: { id: params.id }, data: { isActive: false } });
  return NextResponse.json({ success: true });
}
