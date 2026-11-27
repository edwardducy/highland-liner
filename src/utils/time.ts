const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

const DATE_IN_WORDS = new Intl.DateTimeFormat("en-PH", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const TIME = new Intl.DateTimeFormat("en-PH", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Manila",
});

const SHORT_DATE = new Intl.DateTimeFormat("en-PH", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "Asia/Manila",
});

export function formatDateInWords(date: string): string {
  return DATE_IN_WORDS.format(new Date(`${date}T00:00:00Z`));
}

export function formatTime(timestamp: string): string {
  return TIME.format(new Date(timestamp));
}

export function formatScheduleTime(time: string): string {
  return TIME.format(new Date(`2000-01-01T${time}:00+08:00`));
}

export function formatShortDate(timestamp: string): string {
  return SHORT_DATE.format(new Date(timestamp));
}

export function addDaysToDate(date: string, days: number): string {
  const ms = Date.parse(`${date}T00:00:00Z`) + days * DAY_MS;
  return new Date(ms).toISOString().slice(0, 10);
}

export function addMinutesToTimestamp(timestamp: string, minutes: number): string {
  return new Date(Date.parse(timestamp) + minutes * MINUTE_MS).toISOString();
}

export function getMinutesBetween(start: string, end: string): number {
  return Math.round((Date.parse(end) - Date.parse(start)) / MINUTE_MS);
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}m`;
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
