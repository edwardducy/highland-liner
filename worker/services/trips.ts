import type { TripSearchResult, TripSeatsResponse } from "#shared/schemas";
import { getPhilippineDate } from "#shared/time";
import { findStopIdBySlug } from "../repositories/stops";
import { findTakenSeatsByTripId } from "../repositories/tickets";
import { findActiveTripSchedules } from "../repositories/trip-schedules";
import {
  findSeatLayoutByTripId,
  findTripBetweenStops,
  saveMissingTrips,
  searchTrips,
  type TripSearchRow,
} from "../repositories/trips";
import {
  addDays,
  addMinutes,
  getStartAndEndOfDay,
  parsePhilippineDateTime,
  toDatabaseTimestamp,
} from "../utils/time";
import { getPaymentDueAt, isBookingOpen } from "./bookings";

const DAYS_AHEAD = 7;

export type TripLookupError = "stop_not_found" | "trip_not_found";

export async function createUpcomingTrips(database: D1Database, now: number): Promise<number> {
  const schedules = await findActiveTripSchedules(database);
  const newTrips = [];

  for (let day = 0; day < DAYS_AHEAD; day++) {
    const date = getPhilippineDate(addDays(now, day));

    for (const schedule of schedules) {
      const departureMs = parsePhilippineDateTime(date, schedule.departure_time);

      newTrips.push({
        trip_schedule_id: schedule.id,
        route_id: schedule.route_id,
        bus_id: schedule.bus_id,
        scheduled_departure_at: toDatabaseTimestamp(departureMs),
        scheduled_arrival_at: toDatabaseTimestamp(
          addMinutes(departureMs, schedule.duration_minutes),
        ),
      });
    }
  }

  return saveMissingTrips(database, newTrips);
}

type SearchTripsResult =
  | { ok: true; trips: TripSearchResult[] }
  | { ok: false; error: "stop_not_found" };

export async function getTripSearchResults(
  database: D1Database,
  from: string,
  to: string,
  date: string,
): Promise<SearchTripsResult> {
  const [fromStopId, toStopId] = await Promise.all([
    findStopIdBySlug(database, from),
    findStopIdBySlug(database, to),
  ]);

  if (fromStopId === undefined || toStopId === undefined) {
    return { ok: false, error: "stop_not_found" };
  }

  const { dayStart, dayEnd } = getStartAndEndOfDay(date);
  const rows = await searchTrips(database, { fromStopId, toStopId, dayStart, dayEnd });
  const paymentDueAt = getPaymentDueAt(Date.now());

  return { ok: true, trips: rows.map((row) => toTripSearchResult(row, paymentDueAt)) };
}

type FindTripDetailsResult =
  | { ok: true; trip: TripSearchResult }
  | { ok: false; error: TripLookupError };

export async function findTripDetails(
  database: D1Database,
  tripId: number,
  from: string,
  to: string,
): Promise<FindTripDetailsResult> {
  const [fromStopId, toStopId] = await Promise.all([
    findStopIdBySlug(database, from),
    findStopIdBySlug(database, to),
  ]);

  if (fromStopId === undefined || toStopId === undefined) {
    return { ok: false, error: "stop_not_found" };
  }

  const row = await findTripBetweenStops(database, tripId, fromStopId, toStopId);

  if (row === undefined) {
    return { ok: false, error: "trip_not_found" };
  }

  return { ok: true, trip: toTripSearchResult(row, getPaymentDueAt(Date.now())) };
}

type FindTripSeatsResult =
  | { ok: true; seats: TripSeatsResponse }
  | { ok: false; error: "trip_not_found" };

export async function getTripSeats(
  database: D1Database,
  tripId: number,
): Promise<FindTripSeatsResult> {
  const layout = await findSeatLayoutByTripId(database, tripId);

  if (layout === undefined) {
    return { ok: false, error: "trip_not_found" };
  }

  const takenSeats = await findTakenSeatsByTripId(database, tripId);
  return { ok: true, seats: { layout, taken_seats: takenSeats } };
}

function toTripSearchResult(
  { trip_departure_at, departed_at, ...trip }: TripSearchRow,
  paymentDueAt: string,
): TripSearchResult {
  return {
    ...trip,
    is_booking_open: isBookingOpen(
      { status: trip.status, departed_at, scheduled_departure_at: trip_departure_at },
      paymentDueAt,
    ),
  };
}
