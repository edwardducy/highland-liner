import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import type { HealthResponse } from "#shared/schemas";
import { expireOverdueBookings } from "./repositories/bookings";
import { checkDatabase } from "./repositories/health";
import bookingRouter from "./routers/bookings";
import routeRouter from "./routers/routes";
import stopRouter from "./routers/stops";
import tripRouter from "./routers/trips";
import { createUpcomingTrips } from "./services/trips";
import { toDatabaseTimestamp } from "./utils/time";

const app = new Hono<{ Bindings: Env }>()
  .basePath("/api")
  .get("/health", async (context) => {
    const isDatabaseReachable = await checkDatabase(context.env.DB);
    const responseBody: HealthResponse = { status: "ok", db: isDatabaseReachable };
    return context.json(responseBody, 200);
  })
  .route("/bookings", bookingRouter)
  .route("/routes", routeRouter)
  .route("/stops", stopRouter)
  .route("/trips", tripRouter);

export type AppType = typeof app;

app.notFound((context) => context.json({ error: "Not found" }, 404));

app.onError((error, context) => {
  if (error instanceof HTTPException) {
    return context.json({ error: error.message }, error.status);
  }

  console.error(error);
  return context.json({ error: "Something went wrong" }, 500);
});

const EVERY_MINUTE = "* * * * *";
const DAILY_AT_PHILIPPINE_MIDNIGHT = "0 16 * * *";

async function scheduled(controller: ScheduledController, env: Env): Promise<void> {
  if (controller.cron === EVERY_MINUTE) {
    const now = toDatabaseTimestamp(controller.scheduledTime);
    const expiredCount = await expireOverdueBookings(env.DB, now);

    if (expiredCount > 0) {
      console.log(`Expired bookings: ${expiredCount}`);
    }
  }

  if (controller.cron === DAILY_AT_PHILIPPINE_MIDNIGHT) {
    const createdCount = await createUpcomingTrips(env.DB, controller.scheduledTime);

    if (createdCount > 0) {
      console.log(`Created trips: ${createdCount}`);
    }
  }
}

const worker: ExportedHandler<Env> = { fetch: app.fetch, scheduled };
export default worker;
