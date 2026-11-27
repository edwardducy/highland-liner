import { and, asc, eq, lt } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { alias } from "drizzle-orm/sqlite-core";
import { bus_classes, fares, route_stops } from "../db/tables";

type FareFilters = {
  routeId: number;
  busClassId: number;
  fromStopId: number;
  toStopId: number;
};

export async function findFarePrice(
  database: D1Database,
  { routeId, busClassId, fromStopId, toStopId }: FareFilters,
): Promise<number | undefined> {
  const fromStop = alias(route_stops, "from_stop");
  const toStop = alias(route_stops, "to_stop");

  const fare = await drizzle(database)
    .select({ price_centavos: fares.price_centavos })
    .from(fares)
    .innerJoin(
      fromStop,
      and(eq(fromStop.route_id, fares.route_id), eq(fromStop.stop_id, fares.from_stop_id)),
    )
    .innerJoin(
      toStop,
      and(eq(toStop.route_id, fares.route_id), eq(toStop.stop_id, fares.to_stop_id)),
    )
    .where(
      and(
        eq(fares.route_id, routeId),
        eq(fares.bus_class_id, busClassId),
        eq(fares.from_stop_id, fromStopId),
        eq(fares.to_stop_id, toStopId),
        lt(fromStop.stop_sequence, toStop.stop_sequence),
      ),
    )
    .get();

  return fare?.price_centavos;
}

type FareRow = {
  route_id: number;
  bus_class_name: string;
  from_stop_id: number;
  to_stop_id: number;
  price_centavos: number;
};

export async function findAllFares(database: D1Database): Promise<FareRow[]> {
  return drizzle(database)
    .select({
      route_id: fares.route_id,
      bus_class_name: bus_classes.name,
      from_stop_id: fares.from_stop_id,
      to_stop_id: fares.to_stop_id,
      price_centavos: fares.price_centavos,
    })
    .from(fares)
    .innerJoin(bus_classes, eq(bus_classes.id, fares.bus_class_id))
    .orderBy(asc(fares.price_centavos));
}
