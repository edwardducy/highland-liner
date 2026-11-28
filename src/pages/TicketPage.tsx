import { CircleCheck, MapPin } from "lucide-react";
import { Link, Navigate } from "react-router";
import type { BookingLookupResponse } from "#shared/schemas";
import { BookingLoader, type BookingPageState } from "@/components/BookingLoader";
import { cardClassName, FareLines } from "@/components/Checkout";
import { LogoMark } from "@/components/Logo";
import { PageMessage } from "@/components/PageMessage";
import { PageTitle } from "@/components/PageTitle";
import { QrCode } from "@/components/QrCode";
import { ARRIVE_EARLY_MINUTES, getFareFromTickets, isPaymentOverdue } from "@/utils/bookings";
import { PASSENGER_TYPE_LABELS } from "@/utils/passengers";
import { formatPeso } from "@/utils/prices";
import { getMapLink, getPlaceName } from "@/utils/stops";
import { addMinutesToTimestamp, formatShortDate, formatTime } from "@/utils/time";
import { getDepartureTime, isTripDelayed } from "@/utils/trips";

type Ticket = BookingLookupResponse["tickets"][number];

export function TicketPage() {
  return (
    <>
      <PageTitle title="Your ticket" />
      <BookingLoader>
        {(booking, contactEmail) => <TicketContent booking={booking} contactEmail={contactEmail} />}
      </BookingLoader>
    </>
  );
}

type TicketContentProps = {
  booking: BookingLookupResponse;
  contactEmail: string;
};

function TicketContent({ booking, contactEmail }: TicketContentProps) {
  if (booking.status === "cancelled") {
    return (
      <PageMessage title="This booking is cancelled">
        Booking {booking.reference} is no longer valid for boarding.
      </PageMessage>
    );
  }

  if (isPaymentOverdue(booking, Date.now())) {
    return (
      <PageMessage title="This booking wasn't paid in time">
        The seats for booking {booking.reference} were released. Nothing was charged.
      </PageMessage>
    );
  }

  if (booking.status === "pending_payment") {
    const pageState: BookingPageState = { contactEmail };
    return <Navigate to={`/bookings/${booking.reference}/payment`} replace state={pageState} />;
  }

  return <ConfirmedTicket booking={booking} />;
}

function ConfirmedTicket({ booking }: { booking: BookingLookupResponse }) {
  const { trip } = booking;
  const isTripCancelled = trip.status === "cancelled";
  const toPlace = getPlaceName(booking.to_stop.name);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-16">
      {isTripCancelled ? (
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Your trip to {toPlace} is cancelled
        </h1>
      ) : (
        <>
          <p className="flex items-center gap-2 font-semibold text-brand-700">
            <CircleCheck size={20} aria-hidden="true" />
            Paid
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">
            You're booked to {toPlace}
          </h1>
          <p className="mt-1 text-slate-600">
            Show each passenger's QR code to the conductor when you board.
          </p>
        </>
      )}

      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-6">
          <TripAlert booking={booking} />
          {!isTripCancelled && (
            <>
              <div className="lg:hidden">
                <TerminalCard booking={booking} />
              </div>
              <ul className="grid gap-4 sm:grid-cols-2">
                {booking.tickets.map((ticket) => (
                  <BoardingPass key={ticket.seat_number} booking={booking} ticket={ticket} />
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-6">
          {!isTripCancelled && (
            <div className="hidden lg:block">
              <TerminalCard booking={booking} />
            </div>
          )}
          <PaidCard booking={booking} />
          <p className="text-sm text-slate-600">
            To open this ticket again, use{" "}
            <Link to="/find-booking" className="font-semibold text-brand-700 underline">
              Find my booking
            </Link>{" "}
            with {booking.reference} and your email.
          </p>
        </aside>
      </div>
    </div>
  );
}

function TripAlert({ booking }: { booking: BookingLookupResponse }) {
  const { trip } = booking;

  if (trip.status === "cancelled") {
    return (
      <div
        role="alert"
        className="rounded-2xl bg-red-50 px-5 py-4 text-red-800 ring-1 ring-red-200 sm:px-6"
      >
        <p className="font-semibold">
          Don't go to the terminal. You'll get your money back in full.
        </p>
        {trip.remarks !== null && <p className="text-sm">{trip.remarks}</p>}
      </div>
    );
  }

  if (!isTripDelayed(trip)) {
    return null;
  }

  return (
    <div className="rounded-2xl bg-amber-50 px-5 py-4 text-amber-900 ring-1 ring-amber-200 sm:px-6">
      <p className="font-semibold">
        Delayed from {formatTime(trip.scheduled_departure_at)} to{" "}
        {formatTime(getDepartureTime(trip))}
      </p>
      {trip.remarks !== null && <p className="text-sm">{trip.remarks}</p>}
    </div>
  );
}

function TerminalCard({ booking }: { booking: BookingLookupResponse }) {
  const beThereBy = addMinutesToTimestamp(getDepartureTime(booking.trip), -ARRIVE_EARLY_MINUTES);

  return (
    <section className={`px-5 py-5 sm:px-6 ${cardClassName}`}>
      <h2 className="font-semibold">
        Be at {booking.from_stop.name} by {formatTime(beThereBy)}
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        {ARRIVE_EARLY_MINUTES} minutes before departure.
      </p>
      <p className="mt-3 flex items-start gap-2 text-sm text-slate-700">
        <MapPin size={18} className="mt-0.5 shrink-0 text-brand-700" aria-hidden="true" />
        {booking.from_stop.address}
      </p>
      <a
        href={getMapLink(booking.from_stop)}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-block text-sm font-semibold text-brand-700 underline underline-offset-4"
      >
        Open in Google Maps
      </a>
    </section>
  );
}

function PaidCard({ booking }: { booking: BookingLookupResponse }) {
  return (
    <section className={cardClassName}>
      <div className="flex justify-between gap-4 px-5 py-4 sm:px-6">
        <span className="text-slate-600">Booking</span>
        <span className="font-semibold tracking-wider">{booking.reference}</span>
      </div>
      <div className="border-t border-slate-200 px-5 py-4 sm:px-6">
        <FareLines
          fareCentavos={getFareFromTickets(booking.tickets)}
          passengers={booking.tickets}
        />
      </div>
      <div className="flex items-baseline justify-between border-t border-slate-200 px-5 py-4 font-semibold sm:px-6">
        <span>Total paid</span>
        <span className="text-xl tabular-nums">{formatPeso(booking.total_centavos)}</span>
      </div>
    </section>
  );
}

type BoardingPassProps = {
  booking: BookingLookupResponse;
  ticket: Ticket;
};

function BoardingPass({ booking, ticket }: BoardingPassProps) {
  const departureTime = getDepartureTime(booking.trip);
  const qrValue = `${booking.reference}-${ticket.seat_number}`;

  return (
    <li className="overflow-hidden rounded-2xl bg-brand-700 text-white">
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <span className="flex items-center gap-2 text-sm font-bold">
          <LogoMark tileColor="fill-white" markColor="stroke-brand-700" className="size-6" />
          Highland Liner
        </span>
        <PassField label="Date" value={formatShortDate(departureTime)} isRightAligned />
      </div>
      <div className="flex items-end justify-between gap-3 px-5 pt-4">
        <PassPlace label="From" name={getPlaceName(booking.from_stop.name)} />
        <PassPlace label="To" name={getPlaceName(booking.to_stop.name)} isRightAligned />
      </div>
      <div className="grid grid-cols-3 gap-3 px-5 pt-4">
        <PassField label="Departs" value={formatTime(departureTime)} />
        <PassField label="Seat" value={String(ticket.seat_number)} />
        <PassField label="Class" value={booking.trip.bus_class_name} isRightAligned />
      </div>
      <div className="flex justify-between gap-3 px-5 pt-3 pb-5">
        <PassField label="Passenger" value={ticket.passenger_name} />
        <PassField
          label="Fare"
          value={PASSENGER_TYPE_LABELS[ticket.passenger_type]}
          isRightAligned
        />
      </div>
      <div className="flex flex-col items-center bg-white px-5 pt-5 pb-4 text-slate-900">
        <QrCode value={qrValue} className="size-36" />
        <p className="mt-2 text-xs font-semibold tracking-[0.25em] text-slate-600 uppercase">
          {booking.reference} · Seat {ticket.seat_number}
        </p>
      </div>
    </li>
  );
}

type PassFieldProps = {
  label: string;
  value: string;
  isRightAligned?: boolean;
};

function PassField({ label, value, isRightAligned = false }: PassFieldProps) {
  return (
    <div className={`min-w-0 ${isRightAligned ? "text-right" : ""}`}>
      <p className="text-[11px] font-semibold tracking-wider text-brand-200 uppercase">{label}</p>
      <p className="truncate font-semibold">{value}</p>
    </div>
  );
}

type PassPlaceProps = {
  label: string;
  name: string;
  isRightAligned?: boolean;
};

function PassPlace({ label, name, isRightAligned = false }: PassPlaceProps) {
  return (
    <div className={`min-w-0 ${isRightAligned ? "text-right" : ""}`}>
      <p className="text-[11px] font-semibold tracking-wider text-brand-200 uppercase">{label}</p>
      <p className="truncate font-display text-3xl leading-tight font-extrabold">{name}</p>
    </div>
  );
}
