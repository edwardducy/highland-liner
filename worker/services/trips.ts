import type { TripSearchResult } from "#shared/schemas";
import { getPhilippineDate } from "#shared/time";
import { findActiveTripSchedules } from "../repositories/trip-schedules";
import {
  findTripBetweenStops,
  saveMissingTrips,
  searchTrips,
  type TripSearchFilters,
  type TripSearchRow,
} from "../repositories/trips";
import { addDays, addMinutes, parsePhilippineDateTime, toDatabaseTimestamp } from "../utils/time";
import { getPaymentDueAt, isBookingOpen } from "./bookings";

const DAYS_AHEAD = 7;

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

export async function getTripSearchResults(
  database: D1Database,
  filters: TripSearchFilters,
): Promise<TripSearchResult[]> {
  const rows = await searchTrips(database, filters);
  const paymentDueAt = getPaymentDueAt(Date.now());

  return rows.map((row) => toTripSearchResult(row, paymentDueAt));
}

export async function findTripDetails(
  database: D1Database,
  tripId: number,
  fromStopId: number,
  toStopId: number,
): Promise<TripSearchResult | undefined> {
  const row = await findTripBetweenStops(database, tripId, fromStopId, toStopId);

  if (row === undefined) {
    return undefined;
  }

  return toTripSearchResult(row, getPaymentDueAt(Date.now()));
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
