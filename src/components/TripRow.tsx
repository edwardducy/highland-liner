import { ArrowRight, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import type { TripSearchResult } from "#shared/schemas";
import { formatPeso } from "@/utils/prices";
import { formatTime } from "@/utils/time";
import { getArrivalTime, getDepartureTime, isTripDelayed } from "@/utils/trips";

const FEW_SEATS_LEFT = 10;

type TripRowProps = {
  trip: TripSearchResult;
  seatsPath: string;
};

export function TripRow({ trip, seatsPath }: TripRowProps) {
  const canSelect = trip.status !== "cancelled" && trip.is_booking_open && trip.seats_left > 0;
  const status = getTripStatus(trip);
  const strongColor = canSelect ? "text-slate-900" : "text-slate-400";

  const content = (
    <>
      <div className="min-w-0 flex-1">
        <div
          className={`flex items-center justify-between gap-3 font-display text-lg leading-7 font-bold whitespace-nowrap tabular-nums sm:text-xl ${strongColor}`}
        >
          <p className="flex items-center gap-2">
            {formatTime(getDepartureTime(trip))}
            <ArrowRight
              size={16}
              strokeWidth={2.5}
              className="shrink-0 text-slate-400"
              aria-hidden="true"
            />
            {formatTime(getArrivalTime(trip))}
          </p>
          <p>{formatPeso(trip.price_centavos)}</p>
        </div>
        <div className="mt-0.5 flex items-baseline justify-between gap-3 text-sm">
          <p className={canSelect ? "text-slate-600" : "text-slate-400"}>
            {trip.bus_class_name} · {formatDuration(getDepartureTime(trip), getArrivalTime(trip))}
          </p>
          {status !== null && <p className={`text-right ${status.color}`}>{status.text}</p>}
        </div>
      </div>

      <ChevronRight
        size={20}
        aria-hidden="true"
        className={canSelect ? "shrink-0 text-brand-700" : "invisible shrink-0"}
      />
    </>
  );

  const rowClassName = "flex items-center gap-2 px-4 py-4 sm:gap-6 sm:px-6";

  if (!canSelect) {
    return <div className={rowClassName}>{content}</div>;
  }

  return (
    <Link
      to={seatsPath}
      className={`${rowClassName} transition-colors outline-none hover:bg-brand-50/50 focus-visible:bg-brand-50 focus-visible:ring-3 focus-visible:ring-brand-600/40 focus-visible:ring-inset`}
    >
      {content}
    </Link>
  );
}

type TripStatus = {
  text: string;
  color: string;
};

function getTripStatus(trip: TripSearchResult): TripStatus | null {
  if (trip.status === "cancelled") {
    return { text: "Cancelled", color: "font-medium text-red-700" };
  }

  if (!trip.is_booking_open) {
    return { text: "Booking closed", color: "text-slate-500" };
  }

  if (trip.seats_left <= 0) {
    return { text: "Sold out", color: "text-slate-500" };
  }

  if (isTripDelayed(trip)) {
    return {
      text: `Delayed from ${formatTime(trip.scheduled_departure_at)}`,
      color: "font-medium text-amber-700",
    };
  }

  const seatWord = trip.seats_left === 1 ? "seat" : "seats";
  const color = trip.seats_left <= FEW_SEATS_LEFT ? "font-medium text-amber-700" : "text-slate-600";
  return { text: `${trip.seats_left} ${seatWord} left`, color };
}

function formatDuration(departureAt: string, arrivalAt: string): string {
  const totalMinutes = Math.round((Date.parse(arrivalAt) - Date.parse(departureAt)) / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes} min`;
  }

  return minutes === 0 ? `${hours} hr` : `${hours} hr ${minutes} min`;
}
