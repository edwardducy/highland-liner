import { type SQL, type SQLWrapper, sql } from "drizzle-orm";

export function addMinutesSql(timestamp: SQLWrapper, minutes: SQLWrapper): SQL<string> {
  return sql<string>`strftime('%Y-%m-%dT%H:%M:%SZ', ${timestamp}, ${minutes} || ' minutes')`;
}

export function addMinutesSqlOrNull(
  timestamp: SQLWrapper,
  minutes: SQLWrapper,
): SQL<string | null> {
  return sql<string | null>`strftime('%Y-%m-%dT%H:%M:%SZ', ${timestamp}, ${minutes} || ' minutes')`;
}
