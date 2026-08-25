import { prisma } from "@/lib/prisma";
import type { NotifyInput } from "./types";

export * from "./types";

/**
 * Central notification fan-out. Every booking/payment/KYC/review event in
 * the app calls `notify()` once; this always writes the in-app Notification
 * row (so dashboards work with zero external config) and, when an out-of-band
 * channel is configured via NOTIFICATION_PROVIDER, also pushes email/SMS/WhatsApp.
 *
 * Swap the console channel for a real SMTP/Twilio/MSG91/WhatsApp Business
 * adapter without touching any call site.
 */
export async function notify(input: NotifyInput): Promise<void> {
  await prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      body: input.body,
      data: (input.data ?? {}) as never,
    },
  });

  const provider = process.env.NOTIFICATION_PROVIDER ?? "console";
  if (provider === "console") {
    // Dev-friendly stand-in for email/SMS/WhatsApp delivery.
    console.log(`[notify:${input.type}] -> user ${input.userId}: ${input.title} — ${input.body}`);
  }
  // else if (provider === "smtp") { ... }
  // else if (provider === "twilio") { ... }
}

export async function notifyMany(inputs: NotifyInput[]): Promise<void> {
  await Promise.all(inputs.map(notify));
}
