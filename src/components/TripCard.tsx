import { Link } from "react-router";
import type { TripSearchResult } from "#shared/schemas";
import { getPhilippineDate } from "#shared/time";
import { formatDuration, formatShortDate, formatTime, getMinutesBetween } from "../utils/dates";
import { formatPeso } from "../utils/money";
import { Card } from "./Card";

const FEW_SEATS_LEFT = 10;

type TripCardProps = {
  trip: TripSearchResult;
  fromName: string;
  toName: string;
  searchDate: string;
  seatsLink: string;
};

export function TripCard({ trip, fromName, toName, searchDate, seatsLink }: TripCardProps) {
  const isCancelled = trip.status === "cancelled";
  const isSoldOut = trip.seats_left <= 0;
  const isDelayed =
    trip.estimated_departure_at !== null &&
    trip.estimated_departure_at !== trip.scheduled_departure_at;
  const canSelect = trip.is_booking_open && !isSoldOut;

  const arrivalDate = getPhilippineDate(Date.parse(trip.scheduled_arrival_at));
  const arrivesAnotherDay = arrivalDate !== searchDate;
  const duration = getMinutesBetween(trip.scheduled_departure_at, trip.scheduled_arrival_at);

  return (
    <Card className={canSelect ? "" : "opacity-75"}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xl font-bold">
            {formatTime(trip.scheduled_departure_at)}
            <span className="px-2 text-sm font-normal text-slate-500">
              {formatDuration(duration)}
            </span>
            {formatTime(trip.scheduled_arrival_at)}
          </p>
          <p className="text-sm text-slate-600">
            {fromName} to {toName}
            {arrivesAnotherDay && `, arrives ${formatShortDate(trip.scheduled_arrival_at)}`}
          </p>
        </div>
        <p className="text-xl font-bold text-brand-700">{formatPeso(trip.price_centavos)}</p>
      </div>

      <p className="mt-2 text-sm text-slate-700">
        {trip.bus_class_name} · {trip.plate_number}
      </p>

      {isCancelled && (
        <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          <p className="font-semibold">Trip cancelled</p>
          {trip.remarks !== null && <p>{trip.remarks}</p>}
        </div>
      )}

      {!isCancelled && isDelayed && trip.estimated_departure_at !== null && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <span className="font-semibold">
            Delayed: now leaves {formatTime(trip.estimated_departure_at)}.
          </span>{" "}
          {trip.remarks}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-3">
        <SeatsLeft trip={trip} />
        {canSelect && (
          <Link
            to={seatsLink}
            className="rounded-xl bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            Select seats
          </Link>
        )}
      </div>
    </Card>
  );
}

function SeatsLeft({ trip }: { trip: TripSearchResult }) {
  if (trip.status === "cancelled") {
    return null;
  }

  if (!trip.is_booking_open) {
    return <p className="text-sm font-semibold text-slate-600">Booking closed</p>;
  }

  if (trip.seats_left <= 0) {
    return <p className="text-sm font-semibold text-slate-600">Sold out</p>;
  }

  if (trip.seats_left <= FEW_SEATS_LEFT) {
    return (
      <p className="text-sm font-semibold text-amber-700">Only {trip.seats_left} seats left</p>
    );
  }

  return <p className="text-sm text-slate-700">{trip.seats_left} seats left</p>;
}
