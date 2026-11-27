import { and, asc, eq, gte, isNull, lt, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { alias } from "drizzle-orm/sqlite-core";
import type { SeatLayout, TripSearchResult, TripStatus } from "#shared/schemas";
import {
  bus_classes,
  buses,
  fares,
  route_stops,
  routes,
  tickets,
  trip_events,
  trips,
} from "../db/tables";
import { addMinutesSql, addMinutesSqlOrNull } from "../db/time";

export type TripSearchFilters = {
  fromStopId: number;
  toStopId: number;
  dayStart: string;
  dayEnd: string;
};

type TripsBetweenStopsFilters = {
  fromStopId: number;
  toStopId: number;
  tripId?: number;
  dayStart?: string;
  dayEnd?: string;
};

type NewTrip = typeof trips.$inferInsert;

export type TripSearchRow = Omit<TripSearchResult, "is_booking_open"> & {
  trip_departure_at: string;
  departed_at: string | null;
};

type TripForBooking = {
  route_id: number;
  bus_class_id: number;
  seat_count: number;
  status: TripStatus;
  scheduled_departure_at: string;
  departed_at: string | null;
};

export async function searchTrips(
  database: D1Database,
  filters: TripSearchFilters,
): Promise<TripSearchRow[]> {
  return findTripsBetweenStops(database, filters);
}

export async function findTripBetweenStops(
  database: D1Database,
  tripId: number,
  fromStopId: number,
  toStopId: number,
): Promise<TripSearchRow | undefined> {
  const rows = await findTripsBetweenStops(database, { tripId, fromStopId, toStopId });
  return rows[0];
}

async function findTripsBetweenStops(
  database: D1Database,
  { fromStopId, toStopId, tripId, dayStart, dayEnd }: TripsBetweenStopsFilters,
): Promise<TripSearchRow[]> {
  const drizzleDb = drizzle(database);
  const fromStop = alias(route_stops, "from_stop");
  const toStop = alias(route_stops, "to_stop");
  const seatsTaken = drizzleDb.$count(
    tickets,
    and(eq(tickets.trip_id, trips.id), isNull(tickets.voided_at)),
  );
  const scheduledStart = trips.scheduled_departure_at;
  const estimatedStart = trips.estimated_departure_at;
  const departureAt = addMinutesSql(scheduledStart, fromStop.minutes_from_start);

  const conditions = [lt(fromStop.stop_sequence, toStop.stop_sequence)];

  if (tripId !== undefined) {
    conditions.push(eq(trips.id, tripId));
  }

  if (dayStart !== undefined) {
    conditions.push(gte(departureAt, dayStart));
  }

  if (dayEnd !== undefined) {
    conditions.push(lt(departureAt, dayEnd));
  }

  return drizzleDb
    .select({
      id: trips.id,
      route_name: routes.name,
      bus_class_name: bus_classes.name,
      plate_number: buses.plate_number,
      scheduled_departure_at: departureAt,
      scheduled_arrival_at: addMinutesSql(scheduledStart, toStop.minutes_from_start),
      estimated_departure_at: addMinutesSqlOrNull(estimatedStart, fromStop.minutes_from_start),
      estimated_arrival_at: addMinutesSqlOrNull(estimatedStart, toStop.minutes_from_start),
      remarks: trips.remarks,
      status: trips.status,
      price_centavos: fares.price_centavos,
      seats_left: sql<number>`${buses.seat_count} - ${seatsTaken}`,
      trip_departure_at: scheduledStart,
      departed_at: trip_events.occurred_at,
    })
    .from(trips)
    .innerJoin(routes, eq(routes.id, trips.route_id))
    .innerJoin(buses, eq(buses.id, trips.bus_id))
    .innerJoin(bus_classes, eq(bus_classes.id, buses.bus_class_id))
    .innerJoin(
      fromStop,
      and(eq(fromStop.route_id, trips.route_id), eq(fromStop.stop_id, fromStopId)),
    )
    .innerJoin(toStop, and(eq(toStop.route_id, trips.route_id), eq(toStop.stop_id, toStopId)))
    .innerJoin(
      fares,
      and(
        eq(fares.route_id, trips.route_id),
        eq(fares.bus_class_id, buses.bus_class_id),
        eq(fares.from_stop_id, fromStop.stop_id),
        eq(fares.to_stop_id, toStop.stop_id),
      ),
    )
    .leftJoin(trip_events, and(eq(trip_events.trip_id, trips.id), eq(trip_events.type, "departed")))
    .where(and(...conditions))
    .orderBy(asc(departureAt), asc(trips.id));
}

export async function findSeatLayoutByTripId(
  database: D1Database,
  tripId: number,
): Promise<SeatLayout | undefined> {
  return drizzle(database)
    .select({
      seat_count: buses.seat_count,
      left_seats_per_row: bus_classes.left_seats_per_row,
      right_seats_per_row: bus_classes.right_seats_per_row,
      back_row_seats: bus_classes.back_row_seats,
      has_comfort_room: bus_classes.has_comfort_room,
    })
    .from(trips)
    .innerJoin(buses, eq(buses.id, trips.bus_id))
    .innerJoin(bus_classes, eq(bus_classes.id, buses.bus_class_id))
    .where(eq(trips.id, tripId))
    .get();
}

export async function findTripById(
  database: D1Database,
  tripId: number,
): Promise<TripForBooking | undefined> {
  return drizzle(database)
    .select({
      route_id: trips.route_id,
      bus_class_id: buses.bus_class_id,
      seat_count: buses.seat_count,
      status: trips.status,
      scheduled_departure_at: trips.scheduled_departure_at,
      departed_at: trip_events.occurred_at,
    })
    .from(trips)
    .innerJoin(buses, eq(buses.id, trips.bus_id))
    .leftJoin(trip_events, and(eq(trip_events.trip_id, trips.id), eq(trip_events.type, "departed")))
    .where(eq(trips.id, tripId))
    .get();
}

export async function saveMissingTrips(database: D1Database, newTrips: NewTrip[]): Promise<number> {
  if (newTrips.length === 0) {
    return 0;
  }

  const drizzleDb = drizzle(database);
  const [firstTrip, ...otherTrips] = newTrips.map((trip) =>
    drizzleDb.insert(trips).values(trip).onConflictDoNothing().returning({ id: trips.id }),
  );

  const results = await drizzleDb.batch([firstTrip, ...otherTrips]);

  let createdCount = 0;

  for (const createdTrips of results) {
    createdCount += createdTrips.length;
  }

  return createdCount;
}
