import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { TripSearchQuerySchema, type TripSearchResponse } from "@shuttle/shared";
import { findStopIdBySlug } from "../repositories/stops";
import { searchTrips } from "../repositories/trips";
import { getStartAndEndOfDay } from "../utils/time";

const tripRouter = new Hono<{ Bindings: Env }>();

tripRouter.get(
  "/",
  zValidator("query", TripSearchQuerySchema, (result, context) => {
    if (!result.success) {
      const issues = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return context.json({ error: "Invalid search", issues }, 400);
    }
  }),
  async (context) => {
    const { from, to, date } = context.req.valid("query");

    const fromStopId = await findStopIdBySlug(context.env.DB, from);
    const toStopId = await findStopIdBySlug(context.env.DB, to);

    if (fromStopId === undefined || toStopId === undefined) {
      return context.json({ error: "Stop not found" }, 404);
    }

    const { dayStart, dayEnd } = getStartAndEndOfDay(date);

    const trips = await searchTrips(context.env.DB, {
      fromStopId,
      toStopId,
      dayStart,
      dayEnd,
    });

    const responseBody: TripSearchResponse = { trips };
    return context.json(responseBody);
  },
);

export default tripRouter;
