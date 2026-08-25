import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { notify } from "@/lib/notifications";
import { splitCommission } from "@/lib/commission";
import { generateReferenceNumber } from "@/lib/utils";

const VALID_ACTIONS = ["accept", "reject", "start", "complete", "cancel"] as const;
type Action = (typeof VALID_ACTIONS)[number];

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const action = body?.action as Action | undefined;
  if (!action || !VALID_ACTIONS.includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: { customer: { include: { user: true } }, provider: { include: { user: true } }, service: true },
  });
  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

  const isCustomer = session.user.role === "CUSTOMER" && session.user.customerId === booking.customerId;
  const isProvider = session.user.role === "PROVIDER" && session.user.providerId === booking.providerId;
  if (!isCustomer && !isProvider) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (action === "accept" || action === "reject") {
    if (!isProvider) return NextResponse.json({ error: "Only the provider can respond to this request" }, { status: 403 });
    if (!["REQUESTED", "PENDING_CONFIRMATION"].includes(booking.status)) {
      return NextResponse.json({ error: "Booking can no longer be responded to" }, { status: 409 });
    }
    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: action === "accept" ? "ACCEPTED" : "REJECTED",
        acceptedAt: action === "accept" ? new Date() : undefined,
      },
    });
    await notify({
      userId: booking.customer.user.id,
      type: "BOOKING",
      title: action === "accept" ? "Booking confirmed" : "Booking declined",
      body: `${booking.service.name} on ${new Date(booking.scheduledAt).toLocaleDateString("en-IN")} was ${
        action === "accept" ? "accepted" : "declined"
      } by the provider.`,
      data: { bookingId: booking.id },
    });
    return NextResponse.json({ success: true, booking: updated });
  }

  if (action === "start") {
    if (!isProvider) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (booking.status !== "ACCEPTED") return NextResponse.json({ error: "Booking must be accepted first" }, { status: 409 });
    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "IN_PROGRESS", startedAt: new Date() },
    });
    return NextResponse.json({ success: true, booking: updated });
  }

  if (action === "complete") {
    if (!isProvider) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (!["ACCEPTED", "IN_PROGRESS"].includes(booking.status)) {
      return NextResponse.json({ error: "Booking is not in progress" }, { status: 409 });
    }

    const finalPrice = Number(booking.priceFinal ?? booking.priceQuoted ?? 0);
    const commissionPct = Number(booking.commissionPct ?? 15);
    const { commissionAmount, providerEarning } = splitCommission(finalPrice, commissionPct);

    const [updated] = await prisma.$transaction([
      prisma.booking.update({ where: { id: booking.id }, data: { status: "COMPLETED", completedAt: new Date() } }),
      prisma.provider.update({
        where: { id: booking.providerId! },
        data: { completedJobs: { increment: 1 } },
      }),
      prisma.invoice.upsert({
        where: { bookingId: booking.id },
        create: {
          invoiceNumber: generateReferenceNumber("INV"),
          bookingId: booking.id,
          subtotal: finalPrice,
          commissionAmount,
          total: finalPrice,
        },
        update: {},
      }),
      prisma.transaction.create({
        data: {
          type: "COMMISSION",
          direction: "CREDIT",
          amount: commissionAmount,
          bookingId: booking.id,
          description: `Platform commission (${commissionPct}%) on booking ${booking.bookingNumber}`,
        },
      }),
    ]);

    await notify({
      userId: booking.customer.user.id,
      type: "BOOKING",
      title: "Service completed",
      body: `${booking.service.name} is marked complete. Leave a review for your provider.`,
      data: { bookingId: booking.id, providerEarning },
    });

    return NextResponse.json({ success: true, booking: updated });
  }

  if (action === "cancel") {
    if (["COMPLETED", "CANCELLED", "REJECTED"].includes(booking.status)) {
      return NextResponse.json({ error: "Booking can no longer be cancelled" }, { status: 409 });
    }
    const reason = typeof body?.reason === "string" ? body.reason : "No reason provided";
    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "CANCELLED", cancelledAt: new Date(), cancelledBy: session.user.id, cancellationReason: reason },
    });
    const notifyUserId = isCustomer ? booking.provider?.user.id : booking.customer.user.id;
    if (notifyUserId) {
      await notify({
        userId: notifyUserId,
        type: "BOOKING",
        title: "Booking cancelled",
        body: `${booking.service.name} on ${new Date(booking.scheduledAt).toLocaleDateString("en-IN")} was cancelled. Reason: ${reason}`,
        data: { bookingId: booking.id },
      });
    }
    return NextResponse.json({ success: true, booking: updated });
  }

  return NextResponse.json({ error: "Unhandled action" }, { status: 400 });
}
