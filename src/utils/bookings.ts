import type { BookingLookupResponse } from "#shared/schemas";

export function isPaymentOverdue(booking: BookingLookupResponse, now: number): boolean {
  if (booking.status === "expired") {
    return true;
  }

  return booking.status === "pending_payment" && Date.parse(booking.payment_due_at) <= now;
}
