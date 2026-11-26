import { and, eq, inArray, isNull, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { bookings, tickets } from "../db/tables";

type NewBooking = typeof bookings.$inferInsert;
type NewTicket = Omit<typeof tickets.$inferInsert, "booking_id">;

export async function saveBooking(
  database: D1Database,
  booking: NewBooking,
  newTickets: NewTicket[],
): Promise<"saved" | "seat_taken" | "reference_taken"> {
  const drizzleDb = drizzle(database);
  const bookingId = sql`(select id from bookings where reference = ${booking.reference})`;

  try {
    await drizzleDb.batch([
      drizzleDb.insert(bookings).values(booking),
      ...newTickets.map((ticket) => drizzleDb.insert(tickets).values({ ...ticket, booking_id: bookingId })),
    ]);
    return "saved";
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("tickets.trip_id, tickets.seat_number")) return "seat_taken";
    if (message.includes("bookings.reference")) return "reference_taken";
    throw error;
  }
}

export async function expireOverdueBookings(database: D1Database, now: string): Promise<number> {
  const drizzleDb = drizzle(database);
  const isOverdue = and(eq(bookings.status, "pending_payment"), lte(bookings.payment_due_at, now));
  const overdueBookingIds = drizzleDb.select({ id: bookings.id }).from(bookings).where(isOverdue);

  const results = await drizzleDb.batch([
    drizzleDb
      .update(tickets)
      .set({ voided_at: now })
      .where(and(inArray(tickets.booking_id, overdueBookingIds), isNull(tickets.voided_at))),
    drizzleDb.update(bookings).set({ status: "expired" }).where(isOverdue).returning({ id: bookings.id }),
  ]);

  const expiredBookings = results[1];
  return expiredBookings.length;
}
