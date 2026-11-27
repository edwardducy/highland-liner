import { Hono } from "hono";
import type { RoutesResponse } from "#shared/schemas";
import { getRouteSummaries } from "../services/routes";

const routeRouter = new Hono<{ Bindings: Env }>().get("/", async (context) => {
  const routes = await getRouteSummaries(context.env.DB);

  const responseBody: RoutesResponse = { routes };
  return context.json(responseBody, 200);
});

export default routeRouter;
