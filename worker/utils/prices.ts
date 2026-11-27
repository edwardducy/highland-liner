export function sumTicketPrices(tickets: { price_centavos: number }[]): number {
  let totalCentavos = 0;

  for (const ticket of tickets) {
    totalCentavos += ticket.price_centavos;
  }

  return totalCentavos;
}
