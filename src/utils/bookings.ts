import type { BookingLookupResponse } from "#shared/schemas";

export const ARRIVE_EARLY_MINUTES = 30;

export function isPaymentOverdue(booking: BookingLookupResponse, now: number): boolean {
  if (booking.status === "expired") {
    return true;
  }

  return booking.status === "pending_payment" && Date.parse(booking.payment_due_at) <= now;
}
