import type { RouteSummary } from "#shared/schemas";

export function skipReturnRoutes(routes: RouteSummary[]): RouteSummary[] {
  const outboundRoutes: RouteSummary[] = [];

  for (const route of routes) {
    const isReturnOfListedRoute = outboundRoutes.some(
      (listed) => listed.from.slug === route.to.slug && listed.to.slug === route.from.slug,
    );

    if (!isReturnOfListedRoute) {
      outboundRoutes.push(route);
    }
  }

  return outboundRoutes;
}
