import { Hono } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { BookingRequestSchema, type BookingResponse } from "@shuttle/shared";
import { validate } from "../middleware/validate";
import { createBooking, type BookingError } from "../services/bookings";

const BOOKING_ERRORS: Record<BookingError, { status: ContentfulStatusCode; message: string }> = {
  trip_not_found: { status: 404, message: "Trip not found" },
  stop_not_found: { status: 404, message: "Stop not found" },
  booking_closed: { status: 409, message: "Booking is closed for this trip" },
  route_not_sold: { status: 409, message: "This trip does not travel between these stops" },
  seat_not_on_bus: { status: 409, message: "Seat does not exist on this bus" },
  seat_taken: { status: 409, message: "Seat is already taken" },
};

const bookingRouter = new Hono<{ Bindings: Env }>();

bookingRouter.post("/", validate("json", BookingRequestSchema), async (context) => {
  const result = await createBooking(context.env.DB, context.req.valid("json"));

  if ("error" in result) {
    const { status, message } = BOOKING_ERRORS[result.error];
    return context.json({ error: message }, status);
  }

  const responseBody: BookingResponse = result.booking;
  return context.json(responseBody, 201);
});

export default bookingRouter;
