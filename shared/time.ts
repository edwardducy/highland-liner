const PHILIPPINE_UTC_OFFSET_MS = 8 * 60 * 60 * 1000;

export const PAYMENT_WINDOW_MINUTES = 15;

export function getPhilippineDate(ms: number): string {
  return new Date(ms + PHILIPPINE_UTC_OFFSET_MS).toISOString().slice(0, 10);
}
