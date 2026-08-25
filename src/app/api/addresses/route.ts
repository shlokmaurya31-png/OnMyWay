import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { addressSchema } from "@/lib/validations/booking";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.customerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const addresses = await prisma.address.findMany({
    where: { customerId: session.user.customerId },
    include: { city: true },
    orderBy: { isDefault: "desc" },
  });
  return NextResponse.json({ addresses });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user?.customerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  if (parsed.data.isDefault) {
    await prisma.address.updateMany({ where: { customerId: session.user.customerId }, data: { isDefault: false } });
  }

  const address = await prisma.address.create({
    data: { ...parsed.data, customerId: session.user.customerId },
  });

  return NextResponse.json({ success: true, address });
}
