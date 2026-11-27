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
import { findStopIdBySlug } from "../repositories/stops";
import { findTakenSeatsByTripId } from "../repositories/tickets";
import { findSeatLayoutByTripId } from "../repositories/trips";
import { findTripDetails, getTripSearchResults } from "../services/trips";
import { getStartAndEndOfDay } from "../utils/time";

const tripRouter = new Hono<{ Bindings: Env }>()
  .get("/", validate("query", TripSearchQuerySchema), async (context) => {
    const { from, to, date } = context.req.valid("query");

    const fromStopId = await findStopIdBySlug(context.env.DB, from);
    const toStopId = await findStopIdBySlug(context.env.DB, to);

    if (fromStopId === undefined || toStopId === undefined) {
      return context.json({ error: "Stop not found" }, 404);
    }

    const { dayStart, dayEnd } = getStartAndEndOfDay(date);

    const trips = await getTripSearchResults(context.env.DB, {
      fromStopId,
      toStopId,
      dayStart,
      dayEnd,
    });

    const responseBody: TripSearchResponse = { trips };
    return context.json(responseBody, 200);
  })
  .get(
    "/:tripId",
    validate("param", TripIdParamsSchema),
    validate("query", TripStopsQuerySchema),
    async (context) => {
      const { tripId } = context.req.valid("param");
      const { from, to } = context.req.valid("query");

      const fromStopId = await findStopIdBySlug(context.env.DB, from);
      const toStopId = await findStopIdBySlug(context.env.DB, to);

      if (fromStopId === undefined || toStopId === undefined) {
        return context.json({ error: "Stop not found" }, 404);
      }

      const trip = await findTripDetails(context.env.DB, tripId, fromStopId, toStopId);

      if (trip === undefined) {
        return context.json({ error: "Trip not found" }, 404);
      }

      const responseBody: TripDetailsResponse = trip;
      return context.json(responseBody, 200);
    },
  )
  .get("/:tripId/seats", validate("param", TripIdParamsSchema), async (context) => {
    const { tripId } = context.req.valid("param");

    const layout = await findSeatLayoutByTripId(context.env.DB, tripId);

    if (layout === undefined) {
      return context.json({ error: "Trip not found" }, 404);
    }

    const takenSeats = await findTakenSeatsByTripId(context.env.DB, tripId);

    const responseBody: TripSeatsResponse = { layout, taken_seats: takenSeats };
    return context.json(responseBody, 200);
  });

export default tripRouter;
