import { getTicketPrice, sumTicketPrices } from "#shared/prices";
import type {
  BookingCancelResponse,
  BookingLookupResponse,
  BookingPaymentResponse,
  CreateBookingRequest,
  CreateBookingResponse,
  PaymentMethod,
  TripStatus,
} from "#shared/schemas";
import { PAYMENT_WINDOW_MINUTES } from "#shared/time";
import {
  type BookingLookup,
  cancelUnpaidBooking,
  confirmBooking,
  findBookingByReferenceAndEmail,
  saveBooking,
} from "../repositories/bookings";
import { findFarePrice } from "../repositories/fares";
import { findStopIdBySlug } from "../repositories/stops";
import { findTripById } from "../repositories/trips";
import { generateBookingReference } from "../utils/reference";
import { addMinutes, toDatabaseTimestamp } from "../utils/time";

const MAX_REFERENCE_ATTEMPTS = 3;

export type BookingError =
  | "trip_not_found"
  | "stop_not_found"
  | "booking_closed"
  | "route_not_sold"
  | "seat_not_on_bus"
  | "seat_taken";

type TripBookingState = {
  status: TripStatus;
  departed_at: string | null;
  scheduled_departure_at: string;
};

export function getPaymentDueAt(now: number): string {
  return toDatabaseTimestamp(addMinutes(now, PAYMENT_WINDOW_MINUTES));
}

export function isBookingOpen(trip: TripBookingState, paymentDueAt: string): boolean {
  return (
    trip.status === "scheduled" &&
    trip.departed_at === null &&
    trip.scheduled_departure_at > paymentDueAt
  );
}

type CreateBookingResult =
  | { ok: true; booking: CreateBookingResponse }
  | { ok: false; error: BookingError };

export async function createBooking(
  database: D1Database,
  request: CreateBookingRequest,
): Promise<CreateBookingResult> {
  const trip = await findTripById(database, request.trip_id);

  if (trip === undefined) {
    return { ok: false, error: "trip_not_found" };
  }

  const [fromStopId, toStopId] = await Promise.all([
    findStopIdBySlug(database, request.from),
    findStopIdBySlug(database, request.to),
  ]);

  if (fromStopId === undefined || toStopId === undefined) {
    return { ok: false, error: "stop_not_found" };
  }

  const paymentDueAt = getPaymentDueAt(Date.now());

  if (!isBookingOpen(trip, paymentDueAt)) {
    return { ok: false, error: "booking_closed" };
  }

  const farePrice = await findFarePrice(database, {
    routeId: trip.route_id,
    busClassId: trip.bus_class_id,
    fromStopId,
    toStopId,
  });

  if (farePrice === undefined) {
    return { ok: false, error: "route_not_sold" };
  }

  if (request.passengers.some((passenger) => passenger.seat_number > trip.seat_count)) {
    return { ok: false, error: "seat_not_on_bus" };
  }

  const newTickets = request.passengers.map((passenger) => ({
    trip_id: request.trip_id,
    seat_number: passenger.seat_number,
    passenger_name: passenger.passenger_name,
    passenger_type: passenger.passenger_type,
    price_centavos: getTicketPrice(farePrice, passenger.passenger_type),
  }));

  const totalCentavos = sumTicketPrices(newTickets);

  for (let attempt = 1; attempt <= MAX_REFERENCE_ATTEMPTS; attempt++) {
    const reference = generateBookingReference();

    const outcome = await saveBooking(
      database,
      {
        reference,
        trip_id: request.trip_id,
        from_stop_id: fromStopId,
        to_stop_id: toStopId,
        contact_name: request.contact_name,
        contact_mobile: request.contact_mobile,
        contact_email: request.contact_email,
        payment_due_at: paymentDueAt,
      },
      newTickets,
    );

    if (outcome === "seat_taken") {
      return { ok: false, error: "seat_taken" };
    }

    if (outcome === "saved") {
      return {
        ok: true,
        booking: {
          reference,
          status: "pending_payment",
          payment_due_at: paymentDueAt,
          total_centavos: totalCentavos,
        },
      };
    }
  }

  throw new Error("Could not create a unique booking reference");
}

export async function findBooking(
  database: D1Database,
  lookup: BookingLookup,
): Promise<BookingLookupResponse | undefined> {
  return findBookingByReferenceAndEmail(database, lookup);
}

export type PaymentError =
  | "booking_not_found"
  | "already_paid"
  | "booking_cancelled"
  | "payment_expired";

type PayBookingResult =
  | { ok: true; booking: BookingPaymentResponse }
  | { ok: false; error: PaymentError };

export async function payBooking(
  database: D1Database,
  lookup: BookingLookup,
  paymentMethod: PaymentMethod,
): Promise<PayBookingResult> {
  const now = toDatabaseTimestamp(Date.now());
  const isConfirmed = await confirmBooking(database, lookup, paymentMethod, now);

  if (isConfirmed) {
    return { ok: true, booking: { reference: lookup.reference, status: "confirmed" } };
  }

  const booking = await findBookingByReferenceAndEmail(database, lookup);

  if (booking === undefined) {
    return { ok: false, error: "booking_not_found" };
  }

  if (booking.status === "confirmed") {
    return { ok: false, error: "already_paid" };
  }

  if (booking.status === "cancelled") {
    return { ok: false, error: "booking_cancelled" };
  }

  return { ok: false, error: "payment_expired" };
}

type CancelBookingResult =
  | { ok: true; booking: BookingCancelResponse }
  | { ok: false; error: PaymentError };

export async function cancelBooking(
  database: D1Database,
  lookup: BookingLookup,
): Promise<CancelBookingResult> {
  const now = toDatabaseTimestamp(Date.now());
  const isCancelled = await cancelUnpaidBooking(database, lookup, now);

  if (isCancelled) {
    return { ok: true, booking: { reference: lookup.reference, status: "cancelled" } };
  }

  const booking = await findBookingByReferenceAndEmail(database, lookup);

  if (booking === undefined) {
    return { ok: false, error: "booking_not_found" };
  }

  if (booking.status === "confirmed") {
    return { ok: false, error: "already_paid" };
  }

  if (booking.status === "cancelled") {
    return { ok: false, error: "booking_cancelled" };
  }

  return { ok: false, error: "payment_expired" };
}
