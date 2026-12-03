import { ArrowRight, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import type { TripSearchResult } from "#shared/schemas";
import { getPhilippineDate } from "#shared/time";
import { formatPeso } from "@/utils/prices";
import { formatDuration, formatTime } from "@/utils/time";
import { getArrivalTime, getDepartureTime, isTripDelayed } from "@/utils/trips";

const FEW_SEATS_LEFT = 10;

type TripRowProps = {
  trip: TripSearchResult;
  seatsPath: string;
};

export function TripRow({ trip, seatsPath }: TripRowProps) {
  const canSelect = trip.status !== "cancelled" && trip.is_booking_open && trip.seats_left > 0;
  const status = getTripStatus(trip);
  const departureAt = getDepartureTime(trip);
  const arrivalAt = getArrivalTime(trip);
  const arrivesNextDay =
    getPhilippineDate(Date.parse(arrivalAt)) > getPhilippineDate(Date.parse(departureAt));
  const strongColor = canSelect ? "text-slate-900" : "text-slate-600";

  const content = (
    <>
      <div className="min-w-0 flex-1">
        <div
          className={`flex items-baseline justify-between gap-3 font-display text-lg leading-7 font-bold tabular-nums sm:text-xl ${strongColor}`}
        >
          <p className="flex items-center gap-1 whitespace-nowrap sm:gap-1.5">
            {formatTime(departureAt)}
            <ArrowRight
              size={16}
              strokeWidth={2.5}
              className="shrink-0 text-slate-500"
              aria-hidden="true"
            />
            <span className="sr-only"> to </span>
            {formatTime(arrivalAt)}
            {arrivesNextDay && (
              <span className="self-start font-sans text-sm font-bold text-slate-700">
                +1<span className="sr-only"> day</span>
              </span>
            )}
          </p>
          <p>{formatPeso(trip.price_centavos)}</p>
        </div>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
          <p className={`whitespace-nowrap ${canSelect ? "text-slate-700" : "text-slate-600"}`}>
            {trip.bus_class_name} · {formatDuration(departureAt, arrivalAt)}
          </p>
          <p className={`ml-auto text-right whitespace-nowrap ${status.color}`}>{status.text}</p>
        </div>
      </div>

      <ChevronRight
        size={20}
        aria-hidden="true"
        className={canSelect ? "shrink-0 text-brand-700" : "invisible shrink-0"}
      />
    </>
  );

  const rowClassName = "flex min-h-18 items-center gap-3 px-4 py-4 sm:gap-6 sm:px-6";

  if (!canSelect) {
    return <div className={`${rowClassName} bg-slate-50`}>{content}</div>;
  }

  return (
    <Link
      to={seatsPath}
      className={`${rowClassName} transition-colors outline-none hover:bg-brand-50/60 focus-visible:bg-brand-50 focus-visible:ring-3 focus-visible:ring-brand-600/40 focus-visible:ring-inset`}
    >
      {content}
    </Link>
  );
}

type TripStatus = {
  text: string;
  color: string;
};

function getTripStatus(trip: TripSearchResult): TripStatus {
  if (trip.status === "cancelled") {
    return { text: "Cancelled", color: "font-semibold text-red-700" };
  }

  if (!trip.is_booking_open) {
    return { text: "Booking closed", color: "text-slate-600" };
  }

  if (trip.seats_left <= 0) {
    return { text: "Sold out", color: "text-slate-600" };
  }

  if (isTripDelayed(trip)) {
    return {
      text: `Delayed from ${formatTime(trip.scheduled_departure_at)}`,
      color: "font-semibold text-amber-800",
    };
  }

  const seatWord = trip.seats_left === 1 ? "seat" : "seats";

  if (trip.seats_left <= FEW_SEATS_LEFT) {
    return { text: `${trip.seats_left} ${seatWord} left`, color: "font-semibold text-amber-800" };
  }

  return { text: `${trip.seats_left} ${seatWord} left`, color: "text-slate-700" };
}
