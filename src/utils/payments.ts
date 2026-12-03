import type { PaymentMethod } from "#shared/schemas";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  gcash: "GCash",
  maya: "Maya",
  card: "Credit or debit card",
};
