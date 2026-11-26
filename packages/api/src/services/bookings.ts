import type { BookingRequest, BookingResponse } from "@shuttle/shared";
import { saveBooking } from "../repositories/bookings";
import { findFarePrice } from "../repositories/fares";
import { findStopIdBySlug } from "../repositories/stops";
import { findTripById } from "../repositories/trips";
import { generateBookingReference } from "../utils/reference";
import { toDatabaseTimestamp } from "../utils/time";

const PAYMENT_WINDOW_MS = 15 * 60 * 1000;
const DISCOUNT_PERCENT = 20;
const MAX_REFERENCE_ATTEMPTS = 3;

type PassengerType = BookingRequest["passengers"][number]["passenger_type"];

export type BookingError =
  | "trip_not_found"
  | "stop_not_found"
  | "booking_closed"
  | "route_not_sold"
  | "seat_not_on_bus"
  | "seat_taken";

export async function createBooking(
  database: D1Database,
  request: BookingRequest,
): Promise<{ booking: BookingResponse } | { error: BookingError }> {
  const trip = await findTripById(database, request.trip_id);

  if (trip === undefined) {
    return { error: "trip_not_found" };
  }

  const fromStopId = await findStopIdBySlug(database, request.from);
  const toStopId = await findStopIdBySlug(database, request.to);

  if (fromStopId === undefined || toStopId === undefined) {
    return { error: "stop_not_found" };
  }

  const paymentDueAt = toDatabaseTimestamp(Date.now() + PAYMENT_WINDOW_MS);

  if (trip.status === "cancelled" || trip.departed_at !== null || trip.scheduled_departure_at <= paymentDueAt) {
    return { error: "booking_closed" };
  }

  const farePrice = await findFarePrice(database, {
    routeId: trip.route_id,
    busClassId: trip.bus_class_id,
    fromStopId,
    toStopId,
  });

  if (farePrice === undefined) {
    return { error: "route_not_sold" };
  }

  if (request.passengers.some((passenger) => passenger.seat_number > trip.seat_count)) {
    return { error: "seat_not_on_bus" };
  }

  const newTickets = request.passengers.map((passenger) => ({
    trip_id: request.trip_id,
    seat_number: passenger.seat_number,
    passenger_name: passenger.passenger_name,
    passenger_type: passenger.passenger_type,
    price_centavos: getTicketPrice(farePrice, passenger.passenger_type),
  }));

  const totalCentavos = newTickets.reduce((total, ticket) => total + ticket.price_centavos, 0);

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
      return { error: "seat_taken" };
    }

    if (outcome === "saved") {
      return {
        booking: { reference, status: "pending_payment", payment_due_at: paymentDueAt, total_centavos: totalCentavos },
      };
    }
  }

  throw new Error("Could not create a unique booking reference");
}

function getTicketPrice(farePrice: number, passengerType: PassengerType): number {
  if (passengerType === "regular") {
    return farePrice;
  }

  return Math.round((farePrice * (100 - DISCOUNT_PERCENT)) / 100);
}
