import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { createBookingSchema } from "@/lib/validations/booking";
import { resolveCommissionPct } from "@/lib/commission";
import { getPaymentGateway } from "@/lib/payments";
import { notify } from "@/lib/notifications";
import { generateReferenceNumber } from "@/lib/utils";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const status = url.searchParams.get("status");

  if (session.user.role === "CUSTOMER") {
    const bookings = await prisma.booking.findMany({
      where: { customerId: session.user.customerId, ...(status ? { status: status as never } : {}) },
      orderBy: { scheduledAt: "desc" },
      include: { service: { include: { category: true } }, provider: { include: { user: true } }, address: true },
    });
    return NextResponse.json({ bookings });
  }

  if (session.user.role === "PROVIDER") {
    const bookings = await prisma.booking.findMany({
      where: { providerId: session.user.providerId, ...(status ? { status: status as never } : {}) },
      orderBy: { scheduledAt: "desc" },
      include: { service: { include: { category: true } }, customer: { include: { user: true } }, address: true },
    });
    return NextResponse.json({ bookings });
  }

  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user || session.user.role !== "CUSTOMER" || !session.user.customerId) {
    return NextResponse.json({ error: "Only customers can create bookings" }, { status: 401 });
  }

  const { ok } = rateLimit(`booking:${session.user.id}`, 20, 10 * 60 * 1000);
  if (!ok) return NextResponse.json({ error: "Too many booking attempts. Try again shortly." }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = createBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const data = parsed.data;

  // Ownership / integrity checks — never trust client-supplied prices or IDs blindly.
  const [providerService, address] = await Promise.all([
    prisma.providerService.findUnique({
      where: { id: data.serviceId },
      include: { service: { include: { category: true } }, provider: true },
    }),
    prisma.address.findFirst({ where: { id: data.addressId, customerId: session.user.customerId } }),
  ]);

  if (!providerService || providerService.providerId !== data.providerId) {
    return NextResponse.json({ error: "Selected service is no longer available" }, { status: 404 });
  }
  if (!address) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  const commissionPct = await resolveCommissionPct({
    providerId: providerService.providerId,
    categoryId: providerService.service.categoryId,
  });

  const priceQuoted = providerService.priceType === "QUOTE" ? null : Number(providerService.price);
  const bookingNumber = generateReferenceNumber("OMW");

  const booking = await prisma.booking.create({
    data: {
      bookingNumber,
      customerId: session.user.customerId,
      providerId: providerService.providerId,
      serviceId: providerService.serviceId,
      addressId: address.id,
      status: providerService.priceType === "QUOTE" ? "PENDING_CONFIRMATION" : "REQUESTED",
      scheduledAt: new Date(data.scheduledAt),
      instructions: data.instructions,
      fieldAnswers: (data.fieldAnswers ?? {}) as never,
      priceQuoted,
      priceFinal: priceQuoted,
      commissionPct,
    },
    include: { service: true, provider: { include: { user: true } } },
  });

  if (priceQuoted) {
    const gateway = getPaymentGateway();
    const order = await gateway.createOrder({ amount: priceQuoted, receipt: bookingNumber });
    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        customerId: session.user.customerId,
        amount: priceQuoted,
        status: "PENDING",
        gateway: "MOCK",
        gatewayRefId: order.gatewayOrderId,
      },
    });
  }

  if (booking.provider) {
    await notify({
      userId: booking.provider.user.id,
      type: "BOOKING",
      title: providerService.priceType === "QUOTE" ? "New quote request" : "New job request",
      body: `${booking.service.name} requested for ${new Date(booking.scheduledAt).toLocaleString("en-IN")}`,
      data: { bookingId: booking.id },
    });
  }

  return NextResponse.json({ success: true, bookingId: booking.id, bookingNumber });
}
