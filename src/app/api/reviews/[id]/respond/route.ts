import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { z } from "zod";

const schema = z.object({ response: z.string().min(2).max(500) });

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.user?.providerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const review = await prisma.review.findUnique({ where: { id: params.id } });
  if (!review || review.providerId !== session.user.providerId) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  const response = await prisma.reviewResponse.upsert({
    where: { reviewId: review.id },
    create: { reviewId: review.id, providerId: session.user.providerId, response: parsed.data.response },
    update: { response: parsed.data.response },
  });

  return NextResponse.json({ success: true, response });
}
