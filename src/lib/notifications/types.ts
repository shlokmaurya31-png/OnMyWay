export interface NotifyInput {
  userId: string;
  type:
    | "BOOKING"
    | "PAYMENT"
    | "REVIEW"
    | "KYC"
    | "SUBSCRIPTION"
    | "SUPPORT"
    | "SYSTEM"
    | "DISPUTE";
  title: string;
  body: string;
  data?: Record<string, unknown>;
  /** Also attempt out-of-band delivery (email/SMS/WhatsApp) if channels are configured. */
  channels?: Array<"in_app" | "email" | "sms" | "whatsapp">;
}

export interface NotificationChannel {
  readonly name: string;
  send(input: NotifyInput, recipient: { email?: string | null; phone?: string | null }): Promise<void>;
}
