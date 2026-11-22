import { Hono } from "hono";
import type { HealthResponse } from "@shuttle/shared";
import stopRouter from "./routers/stops";
import tripRouter from "./routers/trips";

const app = new Hono<{ Bindings: Env }>();

app.get("/health", async (context) => {
  const result = await context.env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
  const responseBody: HealthResponse = { status: "ok", db: result?.ok === 1 };
  return context.json(responseBody);
});

app.route("/stops", stopRouter);
app.route("/trips", tripRouter);

export default app;
