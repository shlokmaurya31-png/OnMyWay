import type { PaymentGatewayAdapter } from "./types";
import { MockPaymentGateway } from "./mock";

export * from "./types";

/**
 * Factory that returns the active gateway adapter based on PAYMENT_PROVIDER.
 * Real adapters (RazorpayGateway, CashfreeGateway, ...) live alongside
 * mock.ts and get registered here — everything else in the codebase depends
 * only on the PaymentGatewayAdapter interface.
 */
export function getPaymentGateway(): PaymentGatewayAdapter {
  const provider = process.env.PAYMENT_PROVIDER ?? "mock";

  switch (provider) {
    case "mock":
      return new MockPaymentGateway();
    // case "razorpay": return new RazorpayGateway();
    // case "cashfree": return new CashfreeGateway();
    // case "phonepe": return new PhonePeGateway();
    // case "stripe": return new StripeGateway();
    default:
      console.warn(`[payments] Unknown PAYMENT_PROVIDER "${provider}", falling back to mock.`);
      return new MockPaymentGateway();
  }
}
