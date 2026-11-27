import { createMiddleware } from "hono/factory";

export function rateLimit(action: string) {
  return createMiddleware<{ Bindings: Env }>(async (context, next) => {
    const ip = context.req.header("cf-connecting-ip") ?? "unknown";
    const { success } = await context.env.RATE_LIMITER.limit({ key: `${action}:${ip}` });

    if (!success) {
      return context.json({ error: "Too many requests, try again in a minute" }, 429);
    }

    await next();
  });
}
