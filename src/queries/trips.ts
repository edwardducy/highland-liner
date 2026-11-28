import { queryOptions, useQuery } from "@tanstack/react-query";
import type {
  TripDetailsResponse,
  TripSearchQuery,
  TripSearchResult,
  TripSeatsResponse,
} from "#shared/schemas";
import { client } from "@/api";

export function useTripSearch(search: TripSearchQuery) {
  return useQuery({
    queryKey: ["trips", search.from, search.to, search.date],
    queryFn: () => fetchTrips(search),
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

export function useTripDetails(tripId: number, from: string, to: string) {
  return useQuery({
    queryKey: ["trip", tripId, from, to],
    queryFn: () => fetchTripDetails(tripId, from, to),
  });
}

export function tripSeatsQueryOptions(tripId: number) {
  return queryOptions({
    queryKey: ["trip-seats", tripId],
    queryFn: () => fetchTripSeats(tripId),
  });
}

export function useTripSeats(tripId: number) {
  return useQuery(tripSeatsQueryOptions(tripId));
}

async function fetchTripDetails(
  tripId: number,
  from: string,
  to: string,
): Promise<TripDetailsResponse> {
  const response = await client.api.trips[":tripId"].$get({
    param: { tripId: String(tripId) },
    query: { from, to },
  });

  if (response.status === 404) {
    throw new Error("We couldn't find this trip for these stops.");
  }

  if (!response.ok) {
    throw new Error("Couldn't load the trip. Check your connection.");
  }

  return response.json();
}

async function fetchTripSeats(tripId: number): Promise<TripSeatsResponse> {
  const response = await client.api.trips[":tripId"].seats.$get({
    param: { tripId: String(tripId) },
  });

  if (!response.ok) {
    throw new Error("Couldn't load the seats. Check your connection.");
  }

  return response.json();
}
