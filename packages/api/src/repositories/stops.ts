import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { stops } from "../db/tables";

export async function findStopIdBySlug(database: D1Database, slug: string): Promise<number | undefined> {
  const stop = await drizzle(database)
    .select({ id: stops.id })
    .from(stops)
    .where(eq(stops.slug, slug))
    .get();

  return stop?.id;
}
