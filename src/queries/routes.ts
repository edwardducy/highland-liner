import { useQuery } from "@tanstack/react-query";
import type { RouteSummary } from "#shared/schemas";
import { client } from "../api";

export function useRoutes() {
  return useQuery({ queryKey: ["routes"], queryFn: fetchRoutes });
}

async function fetchRoutes(): Promise<RouteSummary[]> {
  const response = await client.api.routes.$get();

  if (!response.ok) {
    throw new Error("Couldn't load the routes. Check your connection.");
  }

  const body = await response.json();
  return body.routes;
}
