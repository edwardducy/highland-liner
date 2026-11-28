import { useQuery } from "@tanstack/react-query";
import type { Stop } from "#shared/schemas";
import { client } from "@/api";

export function useStops() {
  return useQuery({ queryKey: ["stops"], queryFn: fetchStops });
}

async function fetchStops(): Promise<Stop[]> {
  const response = await client.api.stops.$get();

  if (!response.ok) {
    throw new Error("Couldn't load the stops. Check your connection.");
  }

  const body = await response.json();
  return body.stops;
}
