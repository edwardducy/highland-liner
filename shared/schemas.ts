import { z } from "zod";
import {
  BOOKING_REFERENCE_ALPHABET,
  BOOKING_REFERENCE_LENGTH,
  BOOKING_REFERENCE_PREFIX,
} from "./references";

export const TRIP_STATUSES = ["scheduled", "cancelled"] as const;
export const BOOKING_STATUSES = ["pending_payment", "confirmed", "expired", "cancelled"] as const;
export const PASSENGER_TYPES = ["regular", "student", "senior", "pwd"] as const;
export const PAYMENT_METHODS = ["gcash", "maya", "card"] as const;

const BOOKING_REFERENCE_PATTERN = new RegExp(
  `^${BOOKING_REFERENCE_PREFIX}[${BOOKING_REFERENCE_ALPHABET}]{${BOOKING_REFERENCE_LENGTH}}$`,
);

const TripStatusSchema = z.enum(TRIP_STATUSES);
export type TripStatus = z.infer<typeof TripStatusSchema>;

export const HealthResponseSchema = z.object({
  status: z.literal("ok"),
  db: z.boolean(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

const StopSlugSchema = z
  .string()
  .regex(/^[a-z0-9-]+$/, "Use lowercase letters, digits and hyphens");

export const TripSearchQuerySchema = z
  .object({
    from: StopSlugSchema,
    to: StopSlugSchema,
    date: z.iso.date(),
  })
  .refine((query) => query.from !== query.to, {
    message: "Must be different from the origin stop",
    path: ["to"],
  });
export type TripSearchQuery = z.infer<typeof TripSearchQuerySchema>;

export const TripSearchResultSchema = z.object({
  id: z.number().int(),
  route_name: z.string(),
  bus_class_name: z.string(),
  plate_number: z.string(),
  scheduled_departure_at: z.string(),
  scheduled_arrival_at: z.string(),
  estimated_departure_at: z.string().nullable(),
  estimated_arrival_at: z.string().nullable(),
  remarks: z.string().nullable(),
  status: TripStatusSchema,
  price_centavos: z.number().int(),
  seats_left: z.number().int(),
  is_booking_open: z.boolean(),
});
export type TripSearchResult = z.infer<typeof TripSearchResultSchema>;

export const TripSearchResponseSchema = z.object({
  trips: z.array(TripSearchResultSchema),
});
export type TripSearchResponse = z.infer<typeof TripSearchResponseSchema>;

export const TripStopsQuerySchema = z
  .object({
    from: StopSlugSchema,
    to: StopSlugSchema,
  })
  .refine((query) => query.from !== query.to, {
    message: "Must be different from the origin stop",
    path: ["to"],
  });

export const TripIdParamsSchema = z.object({
  tripId: z
    .string()
    .regex(/^[1-9][0-9]*$/, "Must be a whole number above 0")
    .transform(Number),
});

export const TripDetailsResponseSchema = TripSearchResultSchema;
export type TripDetailsResponse = z.infer<typeof TripDetailsResponseSchema>;

export const SeatLayoutSchema = z.object({
  seat_count: z.number().int(),
  left_seats_per_row: z.number().int(),
  right_seats_per_row: z.number().int(),
  back_row_seats: z.number().int(),
  has_comfort_room: z.boolean(),
});
export type SeatLayout = z.infer<typeof SeatLayoutSchema>;

export const TripSeatsResponseSchema = z.object({
  layout: SeatLayoutSchema,
  taken_seats: z.array(z.number().int()),
});
export type TripSeatsResponse = z.infer<typeof TripSeatsResponseSchema>;

export const StopSchema = z.object({
  slug: StopSlugSchema,
  name: z.string(),
  city: z.string(),
  province: z.string(),
});
export type Stop = z.infer<typeof StopSchema>;

export const StopsResponseSchema = z.object({
  stops: z.array(StopSchema),
});
export type StopsResponse = z.infer<typeof StopsResponseSchema>;

const RouteEndSchema = z.object({
  slug: StopSlugSchema,
  name: z.string(),
});

export const RouteSummarySchema = z.object({
  id: z.number().int(),
  from: RouteEndSchema,
  to: RouteEndSchema,
  via: z.string(),
  fares: z.array(
    z.object({
      bus_class_name: z.string(),
      price_centavos: z.number().int(),
    }),
  ),
});
export type RouteSummary = z.infer<typeof RouteSummarySchema>;

export const RoutesResponseSchema = z.object({
  routes: z.array(RouteSummarySchema),
});
export type RoutesResponse = z.infer<typeof RoutesResponseSchema>;

const ContactEmailSchema = z.email("Enter a valid email, like juan@example.com");

const PassengerTypeSchema = z.enum(PASSENGER_TYPES);
export type PassengerType = z.infer<typeof PassengerTypeSchema>;

export const MAX_SEATS_PER_BOOKING = 10;

const PassengerSchema = z.object({
  passenger_name: z.string().trim().min(1, "Required"),
  passenger_type: PassengerTypeSchema,
  seat_number: z.number().int().positive(),
});

export const CreateBookingRequestSchema = z
  .object({
    trip_id: z.number().int().positive(),
    from: StopSlugSchema,
    to: StopSlugSchema,
    contact_name: z.string().trim().min(1, "Required"),
    contact_mobile: z.string().regex(/^09[0-9]{9}$/, "Use the format 09171234567"),
    contact_email: ContactEmailSchema,
    passengers: z
      .array(PassengerSchema)
      .min(1, "Add at least one passenger")
      .max(MAX_SEATS_PER_BOOKING, `Book up to ${MAX_SEATS_PER_BOOKING} seats at a time`)
      .refine(
        (passengers) => {
          const seatNumbers = passengers.map((passenger) => passenger.seat_number);
          return new Set(seatNumbers).size === seatNumbers.length;
        },
        { message: "Each passenger needs a different seat" },
      ),
  })
  .refine((booking) => booking.from !== booking.to, {
    message: "Must be different from the origin stop",
    path: ["to"],
  });
export type CreateBookingRequest = z.infer<typeof CreateBookingRequestSchema>;

export const CreateBookingResponseSchema = z.object({
  reference: z.string(),
  status: z.literal("pending_payment"),
  payment_due_at: z.string(),
  total_centavos: z.number().int(),
});
export type CreateBookingResponse = z.infer<typeof CreateBookingResponseSchema>;

export const BookingReferenceParamsSchema = z.object({
  reference: z
    .string()
    .trim()
    .toUpperCase()
    .regex(BOOKING_REFERENCE_PATTERN, `Use the format ${BOOKING_REFERENCE_PREFIX}XXXXX`),
});

export const BookingContactSchema = z.object({
  contact_email: ContactEmailSchema,
});

const PaymentMethodSchema = z.enum(PAYMENT_METHODS);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

export const PayBookingRequestSchema = BookingContactSchema.extend({
  payment_method: PaymentMethodSchema,
});

const BookingStopSchema = z.object({
  slug: StopSlugSchema,
  name: z.string(),
  address: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});
export type BookingStop = z.infer<typeof BookingStopSchema>;

export const BookingLookupResponseSchema = z.object({
  reference: z.string(),
  status: z.enum(BOOKING_STATUSES),
  payment_due_at: z.string(),
  payment_method: PaymentMethodSchema.nullable(),
  fare_centavos: z.number().int(),
  total_centavos: z.number().int(),
  from_stop: BookingStopSchema,
  to_stop: BookingStopSchema,
  trip: z.object({
    id: z.number().int(),
    route_name: z.string(),
    bus_class_name: z.string(),
    plate_number: z.string(),
    status: TripStatusSchema,
    remarks: z.string().nullable(),
    scheduled_departure_at: z.string(),
    scheduled_arrival_at: z.string(),
    estimated_departure_at: z.string().nullable(),
    estimated_arrival_at: z.string().nullable(),
  }),
  tickets: z.array(
    z.object({
      seat_number: z.number().int(),
      passenger_name: z.string(),
      passenger_type: PassengerTypeSchema,
      price_centavos: z.number().int(),
    }),
  ),
});
export type BookingLookupResponse = z.infer<typeof BookingLookupResponseSchema>;

export const BookingPaymentResponseSchema = z.object({
  reference: z.string(),
  status: z.literal("confirmed"),
});
export type BookingPaymentResponse = z.infer<typeof BookingPaymentResponseSchema>;

export const BookingCancelResponseSchema = z.object({
  reference: z.string(),
  status: z.literal("cancelled"),
});
export type BookingCancelResponse = z.infer<typeof BookingCancelResponseSchema>;
