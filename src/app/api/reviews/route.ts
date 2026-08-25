import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/rbac";
import { reviewSchema } from "@/lib/validations/booking";
import { notify } from "@/lib/notifications";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user?.customerId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const data = parsed.data;

  const booking = await prisma.booking.findUnique({ where: { id: data.bookingId }, include: { review: true } });
  if (!booking || booking.customerId !== session.user.customerId) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  if (booking.status !== "COMPLETED") {
    return NextResponse.json({ error: "Only completed bookings can be reviewed" }, { status: 409 });
  }
  if (booking.review) {
    return NextResponse.json({ error: "This booking has already been reviewed" }, { status: 409 });
  }
  if (!booking.providerId) {
    return NextResponse.json({ error: "This booking has no provider on record" }, { status: 409 });
  }

  const review = await prisma.review.create({
    data: {
      bookingId: booking.id,
      customerId: session.user.customerId,
      providerId: booking.providerId,
      ratingOverall: data.ratingOverall,
      ratingQuality: data.ratingQuality,
      ratingPunctuality: data.ratingPunctuality,
      ratingBehaviour: data.ratingBehaviour,
      ratingValue: data.ratingValue,
      comment: data.comment,
    },
  });

  const agg = await prisma.review.aggregate({ where: { providerId: booking.providerId }, _avg: { ratingOverall: true }, _count: true });
  const provider = await prisma.provider.update({
    where: { id: booking.providerId },
    data: { ratingAvg: agg._avg.ratingOverall ?? data.ratingOverall, ratingCount: agg._count },
    include: { user: true },
  });

  await notify({
    userId: provider.user.id,
    type: "REVIEW",
    title: "New review received",
    body: `You received a ${data.ratingOverall}-star review.`,
    data: { reviewId: review.id },
  });

  return NextResponse.json({ success: true, review });
}
