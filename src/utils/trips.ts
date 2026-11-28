import type { TripSearchQuery } from "#shared/schemas";

type TripTimes = {
  scheduled_departure_at: string;
  scheduled_arrival_at: string;
  estimated_departure_at: string | null;
  estimated_arrival_at: string | null;
};

export function getSearchPath(search: TripSearchQuery): string {
  return `/trips?${new URLSearchParams(search)}`;
}

export function isTripDelayed(trip: TripTimes): boolean {
  return (
    trip.estimated_departure_at !== null &&
    trip.estimated_departure_at !== trip.scheduled_departure_at
  );
}

export function getDepartureTime(trip: TripTimes): string {
  return trip.estimated_departure_at ?? trip.scheduled_departure_at;
}

export function getArrivalTime(trip: TripTimes): string {
  return trip.estimated_arrival_at ?? trip.scheduled_arrival_at;
}
