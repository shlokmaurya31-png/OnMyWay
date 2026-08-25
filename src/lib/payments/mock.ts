import type {
  PaymentGatewayAdapter,
  CreateOrderInput,
  CreateOrderResult,
  VerifyPaymentInput,
  RefundInput,
  RefundResult,
} from "./types";

/**
 * Deterministic in-memory gateway used for local dev/demo and for the
 * "Cash / Pay after service" flow. Always succeeds. Swap `PAYMENT_PROVIDER`
 * in .env to a real adapter (Razorpay, Cashfree, PhonePe, Stripe) once you
 * have merchant credentials — the booking flow doesn't need to change.
 */
export class MockPaymentGateway implements PaymentGatewayAdapter {
  readonly name = "mock";

  async createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
    return {
      gatewayOrderId: `mock_order_${input.receipt}`,
      amount: input.amount,
      currency: input.currency ?? "INR",
      clientPayload: { mock: true, receipt: input.receipt },
    };
  }

  async verifyPayment(_input: VerifyPaymentInput): Promise<boolean> {
    return true;
  }

  async refund(input: RefundInput): Promise<RefundResult> {
    return {
      refundId: `mock_refund_${input.gatewayPaymentId}`,
      status: "SUCCESS",
      amount: input.amount,
    };
  }
}
