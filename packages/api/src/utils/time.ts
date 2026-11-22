const PHILIPPINE_UTC_OFFSET = "+08:00";
const DAY_MS = 24 * 60 * 60 * 1000;

function toDatabaseTimestamp(ms: number): string {
  return new Date(ms).toISOString().replace(".000Z", "Z");
}

export function getStartAndEndOfDay(date: string): { dayStart: string; dayEnd: string } {
  const startMs = Date.parse(`${date}T00:00:00${PHILIPPINE_UTC_OFFSET}`);
  return { dayStart: toDatabaseTimestamp(startMs), dayEnd: toDatabaseTimestamp(startMs + DAY_MS) };
}
