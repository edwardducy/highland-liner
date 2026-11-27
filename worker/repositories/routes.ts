import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { route_stops, routes, stops } from "../db/tables";

export type RouteStopRow = {
  route_id: number;
  stop_id: number;
  slug: string;
  name: string;
  minutes_from_start: number;
};

export async function findRouteStopsInOrder(database: D1Database): Promise<RouteStopRow[]> {
  return drizzle(database)
    .select({
      route_id: routes.id,
      stop_id: stops.id,
      slug: stops.slug,
      name: stops.name,
      minutes_from_start: route_stops.minutes_from_start,
    })
    .from(route_stops)
    .innerJoin(routes, eq(routes.id, route_stops.route_id))
    .innerJoin(stops, eq(stops.id, route_stops.stop_id))
    .orderBy(asc(routes.id), asc(route_stops.stop_sequence));
}
