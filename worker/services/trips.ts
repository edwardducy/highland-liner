import { getPhilippineDate } from "#shared/time";
import { findActiveTripSchedules } from "../repositories/trip-schedules";
import { saveMissingTrips } from "../repositories/trips";
import { addDays, addMinutes, parsePhilippineDateTime, toDatabaseTimestamp } from "../utils/time";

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
