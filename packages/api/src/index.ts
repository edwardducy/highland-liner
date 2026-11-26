import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import type { HealthResponse } from "@shuttle/shared";
import { expireOverdueBookings } from "./repositories/bookings";
import bookingRouter from "./routers/bookings";
import stopRouter from "./routers/stops";
import tripRouter from "./routers/trips";
import { toDatabaseTimestamp } from "./utils/time";

const app = new Hono<{ Bindings: Env }>();

app.get("/health", async (context) => {
  const result = await context.env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
  const responseBody: HealthResponse = { status: "ok", db: result?.ok === 1 };
  return context.json(responseBody);
});

app.route("/bookings", bookingRouter);
app.route("/stops", stopRouter);
app.route("/trips", tripRouter);

app.notFound((context) => context.json({ error: "Not found" }, 404));

app.onError((error, context) => {
  if (error instanceof HTTPException) {
    return context.json({ error: error.message }, error.status);
  }

  console.error(error);
  return context.json({ error: "Something went wrong" }, 500);
});

async function scheduled(controller: ScheduledController, env: Env): Promise<void> {
  const now = toDatabaseTimestamp(controller.scheduledTime);
  const expiredCount = await expireOverdueBookings(env.DB, now);

  if (expiredCount > 0) {
    console.log(`Expired bookings: ${expiredCount}`);
  }
}

const worker: ExportedHandler<Env> = { fetch: app.fetch, scheduled };
export default worker;
