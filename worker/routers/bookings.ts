import { Hono } from "hono";
import {
  type BookingCancelResponse,
  BookingContactSchema,
  type BookingLookupResponse,
  type BookingPaymentResponse,
  BookingReferenceParamsSchema,
  CreateBookingRequestSchema,
  type CreateBookingResponse,
  PayBookingRequestSchema,
} from "#shared/schemas";
import { rateLimit } from "../middleware/rate-limit";
import { validate } from "../middleware/validate";
import {
  type BookingError,
  cancelBooking,
  createBooking,
  findBooking,
  type PaymentError,
  payBooking,
} from "../services/bookings";

type ErrorResponse = { status: 404 | 409; message: string };

const BOOKING_ERRORS: Record<BookingError, ErrorResponse> = {
  trip_not_found: { status: 404, message: "Trip not found" },
  stop_not_found: { status: 404, message: "Stop not found" },
  booking_closed: { status: 409, message: "Booking is closed for this trip" },
  route_not_sold: { status: 409, message: "This trip does not travel between these stops" },
  seat_not_on_bus: { status: 409, message: "Seat does not exist on this bus" },
  seat_taken: { status: 409, message: "Seat is already taken" },
};

const PAYMENT_ERRORS: Record<PaymentError, ErrorResponse> = {
  booking_not_found: { status: 404, message: "Booking not found" },
  already_paid: { status: 409, message: "Booking is already paid" },
  booking_cancelled: { status: 409, message: "Booking is cancelled" },
  payment_expired: { status: 409, message: "Payment time has run out" },
};

const bookingRouter = new Hono<{ Bindings: Env }>()
  .post(
    "/",
    rateLimit("booking"),
    validate("json", CreateBookingRequestSchema),
    async (context) => {
      const result = await createBooking(context.env.DB, context.req.valid("json"));

      if (!result.ok) {
        const { status, message } = BOOKING_ERRORS[result.error];
        return context.json({ error: message, code: result.error }, status);
      }

      const responseBody: CreateBookingResponse = result.booking;
      return context.json(responseBody, 201);
    },
  )
  .get(
    "/:reference",
    validate("param", BookingReferenceParamsSchema),
    validate("query", BookingContactSchema),
    async (context) => {
      const { reference } = context.req.valid("param");
      const { contact_email } = context.req.valid("query");

      const booking = await findBooking(context.env.DB, {
        reference,
        contactEmail: contact_email,
      });

      if (booking === undefined) {
        return context.json({ error: "Booking not found" }, 404);
      }

      const responseBody: BookingLookupResponse = booking;
      return context.json(responseBody, 200);
    },
  )
  .post(
    "/:reference/payment",
    rateLimit("payment"),
    validate("param", BookingReferenceParamsSchema),
    validate("json", PayBookingRequestSchema),
    async (context) => {
      const { reference } = context.req.valid("param");
      const { contact_email, payment_method } = context.req.valid("json");

      const result = await payBooking(
        context.env.DB,
        { reference, contactEmail: contact_email },
        payment_method,
      );

      if (!result.ok) {
        const { status, message } = PAYMENT_ERRORS[result.error];
        return context.json({ error: message, code: result.error }, status);
      }

      const responseBody: BookingPaymentResponse = result.booking;
      return context.json(responseBody, 200);
    },
  )
  .post(
    "/:reference/cancel",
    rateLimit("cancel"),
    validate("param", BookingReferenceParamsSchema),
    validate("json", BookingContactSchema),
    async (context) => {
      const { reference } = context.req.valid("param");
      const { contact_email } = context.req.valid("json");

      const result = await cancelBooking(context.env.DB, {
        reference,
        contactEmail: contact_email,
      });

      if (!result.ok) {
        const { status, message } = PAYMENT_ERRORS[result.error];
        return context.json({ error: message, code: result.error }, status);
      }

      const responseBody: BookingCancelResponse = result.booking;
      return context.json(responseBody, 200);
    },
  );

export default bookingRouter;
