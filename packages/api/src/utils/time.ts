const PHILIPPINE_UTC_OFFSET = "+08:00";
const DAY_MS = 24 * 60 * 60 * 1000;

export function toDatabaseTimestamp(ms: number): string {
  return new Date(ms).toISOString().slice(0, 19) + "Z";
}

export function getStartAndEndOfDay(date: string): { dayStart: string; dayEnd: string } {
  const startMs = Date.parse(`${date}T00:00:00${PHILIPPINE_UTC_OFFSET}`);
  return { dayStart: toDatabaseTimestamp(startMs), dayEnd: toDatabaseTimestamp(startMs + DAY_MS) };
}
