/**
 * Payment gateway abstraction.
 *
 * The rest of the app (booking flow, subscription billing, refunds) only
 * ever talks to `PaymentGatewayAdapter`. To add a real Indian gateway,
 * implement this interface (see mock.ts for the reference shape) and
 * register it in `index.ts` — nothing in the booking/refund flow changes.
 */

export interface CreateOrderInput {
  amount: number; // in INR, major units (rupees)
  currency?: string;
  receipt: string; // your internal reference, e.g. booking number
  notes?: Record<string, string>;
}

export interface CreateOrderResult {
  gatewayOrderId: string;
  amount: number;
  currency: string;
  /** Opaque payload the client-side checkout SDK needs (varies per gateway). */
  clientPayload: Record<string, unknown>;
}

export interface VerifyPaymentInput {
  gatewayOrderId: string;
  gatewayPaymentId: string;
  signature?: string;
}

export interface RefundInput {
  gatewayPaymentId: string;
  amount: number; // partial or full
  reason?: string;
}

export interface RefundResult {
  refundId: string;
  status: "PENDING" | "SUCCESS" | "FAILED";
  amount: number;
}

export interface PaymentGatewayAdapter {
  readonly name: string;
  createOrder(input: CreateOrderInput): Promise<CreateOrderResult>;
  verifyPayment(input: VerifyPaymentInput): Promise<boolean>;
  refund(input: RefundInput): Promise<RefundResult>;
}
