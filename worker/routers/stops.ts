import { Hono } from "hono";
import type { StopsResponse } from "#shared/schemas";
import { findAllStops } from "../repositories/stops";

const stopRouter = new Hono<{ Bindings: Env }>()
  .get("/", async (context) => {
    const stops = await findAllStops(context.env.DB);

    const responseBody: StopsResponse = { stops };
    return context.json(responseBody, 200);
  });

export default stopRouter;
