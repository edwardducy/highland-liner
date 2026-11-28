import { Hono } from "hono";
import {
  type TripDetailsResponse,
  TripIdParamsSchema,
  TripSearchQuerySchema,
  type TripSearchResponse,
  type TripSeatsResponse,
  TripStopsQuerySchema,
} from "#shared/schemas";
import { validate } from "../middleware/validate";
import {
  findTripDetails,
  getTripSearchResults,
  getTripSeats,
  type TripLookupError,
} from "../services/trips";

const TRIP_ERRORS: Record<TripLookupError, { status: 404; message: string }> = {
  stop_not_found: { status: 404, message: "Stop not found" },
  trip_not_found: { status: 404, message: "Trip not found" },
};

const tripRouter = new Hono<{ Bindings: Env }>()
  .get("/", validate("query", TripSearchQuerySchema), async (context) => {
    const { from, to, date } = context.req.valid("query");
    const result = await getTripSearchResults(context.env.DB, from, to, date);

    if (!result.ok) {
      const { status, message } = TRIP_ERRORS[result.error];
      return context.json({ error: message }, status);
    }

    const responseBody: TripSearchResponse = { trips: result.trips };
    return context.json(responseBody, 200);
  })
  .get(
    "/:tripId",
    validate("param", TripIdParamsSchema),
    validate("query", TripStopsQuerySchema),
    async (context) => {
      const { tripId } = context.req.valid("param");
      const { from, to } = context.req.valid("query");
      const result = await findTripDetails(context.env.DB, tripId, from, to);

      if (!result.ok) {
        const { status, message } = TRIP_ERRORS[result.error];
        return context.json({ error: message }, status);
      }

      const responseBody: TripDetailsResponse = result.trip;
      return context.json(responseBody, 200);
    },
  )
  .get("/:tripId/seats", validate("param", TripIdParamsSchema), async (context) => {
    const { tripId } = context.req.valid("param");
    const result = await getTripSeats(context.env.DB, tripId);

    if (!result.ok) {
      const { status, message } = TRIP_ERRORS[result.error];
      return context.json({ error: message }, status);
    }

    const responseBody: TripSeatsResponse = result.seats;
    return context.json(responseBody, 200);
  });

export default tripRouter;
