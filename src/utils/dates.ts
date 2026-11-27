const DATE_IN_WORDS = new Intl.DateTimeFormat("en-PH", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDateInWords(date: string): string {
  return DATE_IN_WORDS.format(new Date(`${date}T00:00:00Z`));
}
