import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { customerSignupSchema, providerSignupSchema } from "@/lib/validations/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { notify } from "@/lib/notifications";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const { ok } = rateLimit(`register:${ip}`, 10, 10 * 60 * 1000);
  if (!ok) {
    return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body.role !== "string") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const role = body.role === "provider" ? "provider" : "customer";
  const parsed =
    role === "provider" ? providerSignupSchema.safeParse(body) : customerSignupSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const data = parsed.data;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: data.email.toLowerCase().trim() }, { phone: data.phone }] },
  });
  if (existing) {
    return NextResponse.json({ error: "An account with this email or phone already exists" }, { status: 409 });
  }

  const city = await prisma.city.findFirst({ where: { name: data.city } });
  const passwordHash = await bcrypt.hash(data.password, 12);

  if (role === "customer") {
    const user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase().trim(),
        phone: data.phone,
        name: data.name,
        passwordHash,
        role: "CUSTOMER",
        customer: { create: {} },
      },
      include: { customer: true },
    });

    await notify({
      userId: user.id,
      type: "SYSTEM",
      title: "Welcome to OnMyWay",
      body: "Your account is ready. Search for a service to get started.",
    });

    return NextResponse.json({ success: true });
  }

  // Provider signup
  const providerData = data as typeof data & { categorySlug: string; experienceYears: number };
  const user = await prisma.user.create({
    data: {
      email: providerData.email.toLowerCase().trim(),
      phone: providerData.phone,
      name: providerData.name,
      passwordHash,
      role: "PROVIDER",
      provider: {
        create: {
          experienceYears: providerData.experienceYears,
          cityId: city?.id,
          kycStatus: "NOT_SUBMITTED",
        },
      },
    },
    include: { provider: true },
  });

  const category = await prisma.serviceCategory.findUnique({ where: { slug: providerData.categorySlug } });
  if (category && user.provider) {
    const service = await prisma.service.findFirst({ where: { categoryId: category.id } });
    if (service) {
      await prisma.providerService.create({
        data: {
          providerId: user.provider.id,
          serviceId: service.id,
          price: service.basePrice ?? 500,
          priceType: service.priceType,
        },
      });
    }
  }

  await notify({
    userId: user.id,
    type: "KYC",
    title: "Complete your KYC to start getting jobs",
    body: "Submit your ID and bank details so customers can book you with confidence.",
  });

  return NextResponse.json({ success: true });
}
