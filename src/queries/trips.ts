import { useQuery } from "@tanstack/react-query";
import type { TripSearchQuery, TripSearchResult } from "#shared/schemas";
import { client } from "../api";

export function useTripSearch(search: TripSearchQuery) {
  return useQuery({
    queryKey: ["trips", search.from, search.to, search.date],
    queryFn: () => fetchTrips(search),
    retry: 1,
  });
}

async function fetchTrips(search: TripSearchQuery): Promise<TripSearchResult[]> {
  const response = await client.api.trips.$get({ query: search });

  if (response.status === 404) {
    throw new Error("We couldn't find one of those stops.");
  }

  if (!response.ok) {
    throw new Error("Couldn't load the trips. Check your connection.");
  }

  const body = await response.json();
  return body.trips;
}
