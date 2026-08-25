import { Badge } from "@/components/ui/badge";

const bookingTone: Record<string, "neutral" | "brand" | "success" | "warning" | "danger" | "info"> = {
  PENDING_CONFIRMATION: "warning",
  REQUESTED: "warning",
  ACCEPTED: "info",
  IN_PROGRESS: "brand",
  COMPLETED: "success",
  CANCELLED: "neutral",
  REJECTED: "danger",
  DISPUTED: "danger",
};

const kycTone: Record<string, "neutral" | "brand" | "success" | "warning" | "danger" | "info"> = {
  NOT_SUBMITTED: "neutral",
  PENDING: "warning",
  UNDER_REVIEW: "info",
  VERIFIED: "success",
  REJECTED: "danger",
};

const paymentTone: Record<string, "neutral" | "brand" | "success" | "warning" | "danger" | "info"> = {
  PENDING: "warning",
  SUCCESS: "success",
  FAILED: "danger",
  REFUNDED: "neutral",
  PARTIALLY_REFUNDED: "info",
};

function labelize(value: string) {
  return value.replaceAll("_", " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

export function BookingStatusBadge({ status }: { status: string }) {
  return <Badge tone={bookingTone[status] ?? "neutral"}>{labelize(status)}</Badge>;
}

export function KycStatusBadge({ status }: { status: string }) {
  return <Badge tone={kycTone[status] ?? "neutral"}>{labelize(status)}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: string }) {
  return <Badge tone={paymentTone[status] ?? "neutral"}>{labelize(status)}</Badge>;
}
