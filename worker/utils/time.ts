const PHILIPPINE_UTC_OFFSET = "+08:00";
const PHILIPPINE_UTC_OFFSET_MS = 8 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function toDatabaseTimestamp(ms: number): string {
  return `${new Date(ms).toISOString().slice(0, 19)}Z`;
}

export function parsePhilippineDateTime(date: string, time: string): number {
  return Date.parse(`${date}T${time}:00${PHILIPPINE_UTC_OFFSET}`);
}

export function getPhilippineDate(ms: number): string {
  return new Date(ms + PHILIPPINE_UTC_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(ms: number, days: number): number {
  return ms + days * DAY_MS;
}

export function addMinutes(ms: number, minutes: number): number {
  return ms + minutes * MINUTE_MS;
}

export function getStartAndEndOfDay(date: string): { dayStart: string; dayEnd: string } {
  const startMs = parsePhilippineDateTime(date, "00:00");
  return {
    dayStart: toDatabaseTimestamp(startMs),
    dayEnd: toDatabaseTimestamp(addDays(startMs, 1)),
  };
}
