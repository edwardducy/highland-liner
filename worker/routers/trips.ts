import { Hono } from "hono";
import {
  TripSearchQuerySchema,
  type TripSearchResponse,
  TripSeatsParamsSchema,
  type TripSeatsResponse,
} from "#shared/schemas";
import { validate } from "../middleware/validate";
import { findStopIdBySlug } from "../repositories/stops";
import { findTakenSeatsByTripId } from "../repositories/tickets";
import { findSeatCountByTripId } from "../repositories/trips";
import { getTripSearchResults } from "../services/trips";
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
  .get("/:tripId/seats", validate("param", TripSeatsParamsSchema), async (context) => {
    const { tripId } = context.req.valid("param");

    const seatCount = await findSeatCountByTripId(context.env.DB, tripId);

    if (seatCount === undefined) {
      return context.json({ error: "Trip not found" }, 404);
    }

    const takenSeats = await findTakenSeatsByTripId(context.env.DB, tripId);

    const responseBody: TripSeatsResponse = { seat_count: seatCount, taken_seats: takenSeats };
    return context.json(responseBody, 200);
  });

export default tripRouter;
