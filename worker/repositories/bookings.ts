import { and, asc, eq, gt, inArray, isNull, lte, type SQL, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { alias } from "drizzle-orm/sqlite-core";
import { sumTicketPrices } from "#shared/prices";
import type { BookingLookupResponse, PaymentMethod } from "#shared/schemas";
import {
  bookings,
  bus_classes,
  buses,
  fares,
  route_stops,
  routes,
  stops,
  tickets,
  trips,
} from "../db/tables";
import { addMinutesSql, addMinutesSqlOrNull } from "../db/time";

type NewBooking = typeof bookings.$inferInsert;
type NewTicket = Omit<typeof tickets.$inferInsert, "booking_id">;

export type BookingLookup = {
  reference: string;
  contactEmail: string;
};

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
      ...newTickets.map((ticket) =>
        drizzleDb.insert(tickets).values({ ...ticket, booking_id: bookingId }),
      ),
    ]);
    return "saved";
  } catch (error) {
    const conflict = classifyUniqueConflict(error);

    if (conflict !== null) {
      return conflict;
    }

    throw error;
  }
}

// Cloudflare D1 surfaces SQLite UNIQUE constraint failures only through Error.message / cause.
function classifyUniqueConflict(error: unknown): "seat_taken" | "reference_taken" | null {
  const details = getErrorDetails(error);

  if (details.includes("tickets.trip_id, tickets.seat_number")) {
    return "seat_taken";
  }

  if (details.includes("bookings.reference")) {
    return "reference_taken";
  }

  return null;
}

function getErrorDetails(error: unknown): string {
  if (!(error instanceof Error)) {
    return "";
  }

  const causeMessage = error.cause instanceof Error ? error.cause.message : "";
  return `${error.message} ${causeMessage}`;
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
    drizzleDb
      .update(bookings)
      .set({ status: "expired" })
      .where(isOverdue)
      .returning({ id: bookings.id }),
  ]);

  const expiredBookings = results[1];
  return expiredBookings.length;
}

export async function findBookingByReferenceAndEmail(
  database: D1Database,
  lookup: BookingLookup,
): Promise<BookingLookupResponse | undefined> {
  const drizzleDb = drizzle(database);
  const fromStop = alias(stops, "from_stop");
  const toStop = alias(stops, "to_stop");
  const fromRouteStop = alias(route_stops, "from_route_stop");
  const toRouteStop = alias(route_stops, "to_route_stop");
  const scheduledStart = trips.scheduled_departure_at;
  const estimatedStart = trips.estimated_departure_at;

  const booking = await drizzleDb
    .select({
      reference: bookings.reference,
      status: bookings.status,
      payment_due_at: bookings.payment_due_at,
      payment_method: bookings.payment_method,
      fare_centavos: fares.price_centavos,
      from_stop: {
        slug: fromStop.slug,
        name: fromStop.name,
        address: fromStop.address,
        latitude: fromStop.latitude,
        longitude: fromStop.longitude,
      },
      to_stop: {
        slug: toStop.slug,
        name: toStop.name,
        address: toStop.address,
        latitude: toStop.latitude,
        longitude: toStop.longitude,
      },
      trip: {
        id: trips.id,
        route_name: routes.name,
        bus_class_name: bus_classes.name,
        plate_number: buses.plate_number,
        status: trips.status,
        remarks: trips.remarks,
        scheduled_departure_at: addMinutesSql(scheduledStart, fromRouteStop.minutes_from_start),
        scheduled_arrival_at: addMinutesSql(scheduledStart, toRouteStop.minutes_from_start),
        estimated_departure_at: addMinutesSqlOrNull(
          estimatedStart,
          fromRouteStop.minutes_from_start,
        ),
        estimated_arrival_at: addMinutesSqlOrNull(estimatedStart, toRouteStop.minutes_from_start),
      },
    })
    .from(bookings)
    .innerJoin(trips, eq(trips.id, bookings.trip_id))
    .innerJoin(routes, eq(routes.id, trips.route_id))
    .innerJoin(buses, eq(buses.id, trips.bus_id))
    .innerJoin(bus_classes, eq(bus_classes.id, buses.bus_class_id))
    .innerJoin(fromStop, eq(fromStop.id, bookings.from_stop_id))
    .innerJoin(toStop, eq(toStop.id, bookings.to_stop_id))
    .innerJoin(
      fromRouteStop,
      and(
        eq(fromRouteStop.route_id, trips.route_id),
        eq(fromRouteStop.stop_id, bookings.from_stop_id),
      ),
    )
    .innerJoin(
      toRouteStop,
      and(eq(toRouteStop.route_id, trips.route_id), eq(toRouteStop.stop_id, bookings.to_stop_id)),
    )
    .innerJoin(
      fares,
      and(
        eq(fares.route_id, trips.route_id),
        eq(fares.bus_class_id, buses.bus_class_id),
        eq(fares.from_stop_id, bookings.from_stop_id),
        eq(fares.to_stop_id, bookings.to_stop_id),
      ),
    )
    .where(matchesReferenceAndEmail(lookup))
    .get();

  if (booking === undefined) {
    return undefined;
  }

  const bookingTickets = await drizzleDb
    .select({
      seat_number: tickets.seat_number,
      passenger_name: tickets.passenger_name,
      passenger_type: tickets.passenger_type,
      price_centavos: tickets.price_centavos,
    })
    .from(tickets)
    .innerJoin(bookings, eq(bookings.id, tickets.booking_id))
    .where(eq(bookings.reference, lookup.reference))
    .orderBy(asc(tickets.seat_number));

  return { ...booking, total_centavos: sumTicketPrices(bookingTickets), tickets: bookingTickets };
}

export async function confirmBooking(
  database: D1Database,
  lookup: BookingLookup,
  paymentMethod: PaymentMethod,
  now: string,
): Promise<boolean> {
  const confirmedBookings = await drizzle(database)
    .update(bookings)
    .set({ status: "confirmed", paid_at: now, payment_method: paymentMethod })
    .where(
      and(
        matchesReferenceAndEmail(lookup),
        eq(bookings.status, "pending_payment"),
        gt(bookings.payment_due_at, now),
      ),
    )
    .returning({ id: bookings.id });

  return confirmedBookings.length > 0;
}

export async function cancelUnpaidBooking(
  database: D1Database,
  lookup: BookingLookup,
  now: string,
): Promise<boolean> {
  const drizzleDb = drizzle(database);
  const isCancellable = and(
    matchesReferenceAndEmail(lookup),
    eq(bookings.status, "pending_payment"),
    gt(bookings.payment_due_at, now),
  );
  const cancellableBookingIds = drizzleDb
    .select({ id: bookings.id })
    .from(bookings)
    .where(isCancellable);

  const results = await drizzleDb.batch([
    drizzleDb
      .update(tickets)
      .set({ voided_at: now })
      .where(and(inArray(tickets.booking_id, cancellableBookingIds), isNull(tickets.voided_at))),
    drizzleDb
      .update(bookings)
      .set({ status: "cancelled" })
      .where(isCancellable)
      .returning({ id: bookings.id }),
  ]);

  return results[1].length > 0;
}

function matchesReferenceAndEmail({ reference, contactEmail }: BookingLookup): SQL | undefined {
  return and(
    eq(bookings.reference, reference),
    eq(sql`lower(${bookings.contact_email})`, contactEmail.toLowerCase()),
  );
}
