import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { Stop } from "#shared/schemas";
import { stops } from "../db/tables";

export async function findAllStops(database: D1Database): Promise<Stop[]> {
  return drizzle(database)
    .select({
      slug: stops.slug,
      name: stops.name,
      city: stops.city,
      province: stops.province,
      address: stops.address,
      latitude: stops.latitude,
      longitude: stops.longitude,
    })
    .from(stops)
    .orderBy(asc(stops.name));
}

export async function findStopIdBySlug(
  database: D1Database,
  slug: string,
): Promise<number | undefined> {
  const stop = await drizzle(database)
    .select({ id: stops.id })
    .from(stops)
    .where(eq(stops.slug, slug))
    .get();

  return stop?.id;
}
