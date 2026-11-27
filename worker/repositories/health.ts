import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";

export async function checkDatabase(database: D1Database): Promise<boolean> {
  const result = await drizzle(database).get<{ ok: number }>(sql`select 1 as ok`);
  return result?.ok === 1;
}
