import { Hono } from "hono";
import type { StopsResponse } from "@shuttle/shared";
import { findAllStops } from "../repositories/stops";

const stopRouter = new Hono<{ Bindings: Env }>();

stopRouter.get("/", async (context) => {
  const stops = await findAllStops(context.env.DB);

  const responseBody: StopsResponse = { stops };
  return context.json(responseBody);
});

export default stopRouter;
