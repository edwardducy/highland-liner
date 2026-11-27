import type { RouteSummary } from "#shared/schemas";
import { findAllFares } from "../repositories/fares";
import { findRouteStopsInOrder, type RouteStopRow } from "../repositories/routes";
import { findActiveTripSchedules } from "../repositories/trip-schedules";

export async function getRouteSummaries(database: D1Database): Promise<RouteSummary[]> {
  const [routeStops, schedules, fares] = await Promise.all([
    findRouteStopsInOrder(database),
    findActiveTripSchedules(database),
    findAllFares(database),
  ]);

  const stopsByRoute = new Map<number, RouteStopRow[]>();

  for (const routeStop of routeStops) {
    const stopsOfRoute = stopsByRoute.get(routeStop.route_id) ?? [];
    stopsOfRoute.push(routeStop);
    stopsByRoute.set(routeStop.route_id, stopsOfRoute);
  }

  const summaries: RouteSummary[] = [];

  for (const [routeId, stopsOfRoute] of stopsByRoute) {
    const firstStop = stopsOfRoute[0];
    const lastStop = stopsOfRoute[stopsOfRoute.length - 1];

    if (firstStop === undefined || lastStop === undefined || firstStop === lastStop) {
      continue;
    }

    const departureTimes = schedules
      .filter((schedule) => schedule.route_id === routeId)
      .map((schedule) => schedule.departure_time)
      .sort();

    const fullRoutePrices = fares
      .filter(
        (fare) =>
          fare.route_id === routeId &&
          fare.from_stop_id === firstStop.stop_id &&
          fare.to_stop_id === lastStop.stop_id,
      )
      .map((fare) => fare.price_centavos);

    if (departureTimes.length === 0 || fullRoutePrices.length === 0) {
      continue;
    }

    summaries.push({
      id: routeId,
      from: { slug: firstStop.slug, name: firstStop.name },
      to: { slug: lastStop.slug, name: lastStop.name },
      stops_along_the_way: stopsOfRoute.slice(1, -1).map((routeStop) => routeStop.name),
      duration_minutes: lastStop.minutes_from_start - firstStop.minutes_from_start,
      lowest_price_centavos: Math.min(...fullRoutePrices),
      departure_times: [...new Set(departureTimes)],
    });
  }

  return summaries;
}
