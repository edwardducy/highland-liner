import type { BookingLookupResponse } from "#shared/schemas";
import { Card, CardContent } from "@/components/ui/card";
import { PASSENGER_TYPE_LABELS } from "@/utils/passengers";
import { formatPeso } from "@/utils/prices";
import { formatShortDate, formatTime } from "@/utils/time";

type BookingSummaryProps = {
  booking: BookingLookupResponse;
  totalLabel: string;
};

export function BookingSummary({ booking, totalLabel }: BookingSummaryProps) {
  const { trip } = booking;
  const departureDate = formatShortDate(trip.scheduled_departure_at);
  const arrivalDate = formatShortDate(trip.scheduled_arrival_at);

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <div>
          <p className="text-sm text-slate-600">{departureDate}</p>
          <p className="text-xl font-bold">
            {formatTime(trip.scheduled_departure_at)} {booking.from_stop.name}
          </p>
          <p className="text-slate-700">
            Arrives {formatTime(trip.scheduled_arrival_at)} {booking.to_stop.name}
            {arrivalDate !== departureDate && `, ${arrivalDate}`}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {trip.bus_class_name} · {trip.plate_number}
          </p>
        </div>

        <ul className="flex flex-col divide-y divide-slate-200 border-y border-slate-200">
          {booking.tickets.map((ticket) => (
            <li key={ticket.seat_number} className="flex items-start justify-between gap-3 py-3">
              <div>
                <p className="font-semibold">
                  Seat {ticket.seat_number} · {ticket.passenger_name}
                </p>
                <p className="text-sm text-slate-600">
                  {PASSENGER_TYPE_LABELS[ticket.passenger_type]}
                  {ticket.passenger_type !== "regular" &&
                    `: show a valid ${PASSENGER_TYPE_LABELS[ticket.passenger_type]} ID when boarding`}
                </p>
              </div>
              <p className="font-semibold">{formatPeso(ticket.price_centavos)}</p>
            </li>
          ))}
        </ul>

        <p className="flex justify-between text-lg font-bold">
          <span>{totalLabel}</span>
          <span className="text-brand-700">{formatPeso(booking.total_centavos)}</span>
        </p>
      </CardContent>
    </Card>
  );
}
