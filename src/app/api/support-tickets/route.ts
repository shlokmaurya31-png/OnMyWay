import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { generateReferenceNumber } from "@/lib/utils";
import { z } from "zod";

const schema = z.object({
  category: z.string().min(1),
  subject: z.string().min(3).max(150),
  description: z.string().min(10).max(2000),
});

export async function GET() {
  const session = await getSession();
  if (!session?.user?.customerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tickets = await prisma.supportTicket.findMany({
    where: { customerId: session.user.customerId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ tickets });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user?.customerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const ticket = await prisma.supportTicket.create({
    data: {
      ticketNumber: generateReferenceNumber("TKT"),
      customerId: session.user.customerId,
      category: parsed.data.category,
      subject: parsed.data.subject,
      description: parsed.data.description,
    },
  });

  return NextResponse.json({ success: true, ticket });
}
