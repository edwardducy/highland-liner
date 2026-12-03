// No email is sent, so the browser keeps the bookings made on this device. Without this, a rider
// who forgets their reference has no way back to their ticket.

const STORAGE_KEY = "highland-liner:bookings";
const MAX_SAVED_BOOKINGS = 10;

export type SavedBooking = {
  reference: string;
  contactEmail: string;
  title: string;
  departureAt: string;
};

export function getSavedBookings(): SavedBooking[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(stored) ? stored.filter(isSavedBooking) : [];
  } catch {
    return [];
  }
}

export function saveBooking(booking: SavedBooking): void {
  const others = getSavedBookings().filter((saved) => saved.reference !== booking.reference);
  writeSavedBookings([booking, ...others].slice(0, MAX_SAVED_BOOKINGS));
}

export function forgetBooking(reference: string): void {
  writeSavedBookings(getSavedBookings().filter((saved) => saved.reference !== reference));
}

function writeSavedBookings(bookings: SavedBooking[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Storage can be full or blocked (private browsing); the booking still works without it.
  }
}

function isSavedBooking(value: unknown): value is SavedBooking {
  return (
    typeof value === "object" &&
    value !== null &&
    "reference" in value &&
    typeof value.reference === "string" &&
    "contactEmail" in value &&
    typeof value.contactEmail === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "departureAt" in value &&
    typeof value.departureAt === "string"
  );
}
