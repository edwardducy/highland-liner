type TripTimes = {
  scheduled_departure_at: string;
  estimated_departure_at: string | null;
};

export function isTripDelayed(trip: TripTimes): boolean {
  return (
    trip.estimated_departure_at !== null &&
    trip.estimated_departure_at !== trip.scheduled_departure_at
  );
}
