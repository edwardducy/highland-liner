import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { route_stops, trip_schedules } from "../db/tables";

type ActiveTripSchedule = {
  id: number;
  route_id: number;
  bus_id: number;
  departure_time: string;
  duration_minutes: number;
};

export async function findActiveTripSchedules(database: D1Database): Promise<ActiveTripSchedule[]> {
  return drizzle(database)
    .select({
      id: trip_schedules.id,
      route_id: trip_schedules.route_id,
      bus_id: trip_schedules.bus_id,
      departure_time: trip_schedules.departure_time,
      duration_minutes: sql<number>`max(${route_stops.minutes_from_start})`,
    })
    .from(trip_schedules)
    .innerJoin(route_stops, eq(route_stops.route_id, trip_schedules.route_id))
    .where(eq(trip_schedules.is_active, true))
    .groupBy(trip_schedules.id);
}
