import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { slugify } from "@/lib/utils";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2),
  icon: z.string().optional(),
  description: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user || session.user.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const slug = slugify(parsed.data.name);
  const existing = await prisma.serviceCategory.findUnique({ where: { slug } });
  if (existing) return NextResponse.json({ error: "A category with this name already exists" }, { status: 409 });

  const category = await prisma.serviceCategory.create({
    data: { name: parsed.data.name, slug, icon: parsed.data.icon, description: parsed.data.description },
  });

  return NextResponse.json({ success: true, category });
}
