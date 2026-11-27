import type { PassengerType } from "./schemas";

export const DISCOUNT_PERCENT = 20;

export function getTicketPrice(farePrice: number, passengerType: PassengerType): number {
  if (passengerType === "regular") {
    return farePrice;
  }

  return Math.round((farePrice * (100 - DISCOUNT_PERCENT)) / 100);
}

export function sumTicketPrices(tickets: { price_centavos: number }[]): number {
  let totalCentavos = 0;

  for (const ticket of tickets) {
    totalCentavos += ticket.price_centavos;
  }

  return totalCentavos;
}
