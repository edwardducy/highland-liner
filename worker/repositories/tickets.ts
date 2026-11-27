import { and, asc, eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { tickets } from "../db/tables";

export async function findTakenSeatsByTripId(
  database: D1Database,
  tripId: number,
): Promise<number[]> {
  const validTickets = await drizzle(database)
    .select({ seat_number: tickets.seat_number })
    .from(tickets)
    .where(and(eq(tickets.trip_id, tripId), isNull(tickets.voided_at)))
    .orderBy(asc(tickets.seat_number));

  return validTickets.map((ticket) => ticket.seat_number);
}
