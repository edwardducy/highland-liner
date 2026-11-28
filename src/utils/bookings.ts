import { DISCOUNT_PERCENT } from "#shared/prices";
import type { BookingLookupResponse } from "#shared/schemas";

export const ARRIVE_EARLY_MINUTES = 30;

export function isPaymentOverdue(booking: BookingLookupResponse, now: number): boolean {
  if (booking.status === "expired") {
    return true;
  }

  return booking.status === "pending_payment" && Date.parse(booking.payment_due_at) <= now;
}

export function getFareFromTickets(tickets: BookingLookupResponse["tickets"]): number {
  const regularTicket = tickets.find((ticket) => ticket.passenger_type === "regular");

  if (regularTicket !== undefined) {
    return regularTicket.price_centavos;
  }

  const firstPrice = tickets[0]?.price_centavos ?? 0;
  return Math.round((firstPrice * 100) / (100 - DISCOUNT_PERCENT));
}
