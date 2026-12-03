const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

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

const MONTH_AND_DAY = new Intl.DateTimeFormat("en-PH", {
  month: "short",
  day: "numeric",
  timeZone: "Asia/Manila",
});

const DAY_IN_WORDS = new Intl.DateTimeFormat("en-PH", {
  weekday: "long",
  month: "short",
  day: "numeric",
  timeZone: "Asia/Manila",
});

function parsePhilippineDate(date: string): Date {
  return new Date(`${date}T12:00:00+08:00`);
}

export function formatDayInWords(date: string): string {
  return DAY_IN_WORDS.format(parsePhilippineDate(date));
}

export function formatMonthAndDay(date: string): string {
  return MONTH_AND_DAY.format(parsePhilippineDate(date));
}

export function formatTime(timestamp: string): string {
  return TIME.format(new Date(timestamp));
}

export function formatCalendarDate(date: string): string {
  return SHORT_DATE.format(parsePhilippineDate(date));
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

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

const WEEKDAY = new Intl.DateTimeFormat("en-PH", { weekday: "short", timeZone: "Asia/Manila" });

export function formatTabDate(date: string): { weekday: string; monthAndDay: string } {
  const parsed = parsePhilippineDate(date);
  return { weekday: WEEKDAY.format(parsed), monthAndDay: MONTH_AND_DAY.format(parsed) };
}

export function formatDuration(startAt: string, endAt: string): string {
  const totalMinutes = Math.round((Date.parse(endAt) - Date.parse(startAt)) / MINUTE_MS);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes} min`;
  }

  return minutes === 0 ? `${hours} hr` : `${hours} hr ${minutes} min`;
}
