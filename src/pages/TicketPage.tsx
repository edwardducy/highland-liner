import { Check, CircleCheck, Copy, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import type { BookingLookupResponse } from "#shared/schemas";
import { BookingLoader, type BookingPageState } from "@/components/BookingLoader";
import { cardClassName, SeatLines } from "@/components/Checkout";
import { LogoMark } from "@/components/Logo";
import { PageMessage } from "@/components/PageMessage";
import { PageTitle } from "@/components/PageTitle";
import { QrCode } from "@/components/QrCode";
import { ARRIVE_EARLY_MINUTES, isPaymentOverdue } from "@/utils/bookings";
import { DISCOUNT_ID_HINTS, PASSENGER_TYPE_LABELS } from "@/utils/passengers";
import { PAYMENT_METHOD_LABELS } from "@/utils/payments";
import { formatPeso } from "@/utils/prices";
import { saveBooking } from "@/utils/savedBookings";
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

  return <ConfirmedTicket booking={booking} contactEmail={contactEmail} />;
}

function ConfirmedTicket({ booking, contactEmail }: TicketContentProps) {
  const { trip } = booking;
  const isTripCancelled = trip.status === "cancelled";
  const fromPlace = getPlaceName(booking.from_stop.name);
  const toPlace = getPlaceName(booking.to_stop.name);
  const departureAt = getDepartureTime(trip);

  useEffect(() => {
    saveBooking({
      reference: booking.reference,
      contactEmail,
      title: `${fromPlace} to ${toPlace}`,
      departureAt,
    });
  }, [booking.reference, contactEmail, fromPlace, toPlace, departureAt]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-16">
      <TripAlert booking={booking} />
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
          <p className="mt-1 text-slate-700">
            Show each passenger's QR code to the conductor when you board.
          </p>
        </>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-3">
        <p>
          <span className="text-slate-700">Booking reference </span>
          <span className="font-display text-xl font-bold tracking-wider">{booking.reference}</span>
        </p>
        <CopyButton value={booking.reference} />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8">
        {!isTripCancelled && (
          <section aria-label="Boarding passes" className="min-w-0">
            <ul className="grid gap-4 sm:grid-cols-2">
              {booking.tickets.map((ticket) => (
                <BoardingPass key={ticket.seat_number} booking={booking} ticket={ticket} />
              ))}
            </ul>
          </section>
        )}

        <aside className="flex flex-col gap-6 lg:sticky lg:top-6">
          {!isTripCancelled && <TerminalCard booking={booking} />}
          <PaidCard booking={booking} />
          <p className="text-sm text-slate-600">
            This ticket is saved in this browser under{" "}
            <Link to="/find-booking" className="font-semibold text-brand-700 underline">
              Find my booking
            </Link>
            . On another phone, open it with{" "}
            <span className="whitespace-nowrap">{booking.reference}</span> and {contactEmail}.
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
        className="mb-6 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-red-900 sm:px-6"
      >
        <p className="font-semibold">
          Don't go to the terminal. You'll get your money back in full.
        </p>
        {trip.remarks !== null && <p>{trip.remarks}</p>}
      </div>
    );
  }

  if (!isTripDelayed(trip)) {
    return null;
  }

  return (
    <div
      role="status"
      className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-amber-900 sm:px-6"
    >
      <p className="font-semibold">
        Delayed from {formatTime(trip.scheduled_departure_at)} to{" "}
        {formatTime(getDepartureTime(trip))}
      </p>
      {trip.remarks !== null && <p>{trip.remarks}</p>}
    </div>
  );
}

function TerminalCard({ booking }: { booking: BookingLookupResponse }) {
  const beThereBy = addMinutesToTimestamp(getDepartureTime(booking.trip), -ARRIVE_EARLY_MINUTES);

  return (
    <section className={`px-5 py-5 sm:px-6 ${cardClassName}`}>
      <h2 className="text-lg font-semibold">
        Be at {booking.from_stop.name} by{" "}
        <span className="whitespace-nowrap">{formatTime(beThereBy)}</span>
      </h2>
      <p className="mt-1 text-slate-700">{ARRIVE_EARLY_MINUTES} minutes before departure.</p>
      <p className="mt-3 flex items-start gap-2 text-slate-700">
        <MapPin size={18} className="mt-0.5 shrink-0 text-brand-700" aria-hidden="true" />
        {booking.from_stop.address}
      </p>
      <a
        href={getMapLink(booking.from_stop)}
        target="_blank"
        rel="noreferrer"
        className="mt-1 inline-flex min-h-12 items-center font-semibold text-brand-700 underline underline-offset-4"
      >
        Open in Google Maps
      </a>
    </section>
  );
}

function PaidCard({ booking }: { booking: BookingLookupResponse }) {
  return (
    <section className={cardClassName}>
      <div className="px-5 pt-5 pb-4 sm:px-6">
        <h2 className="mb-3 text-lg font-semibold">Receipt</h2>
        <SeatLines fareCentavos={booking.fare_centavos} passengers={booking.tickets} />
      </div>
      <div className="border-t border-slate-200 px-5 py-4 sm:px-6">
        <p className="flex items-baseline justify-between font-semibold">
          <span>Total paid</span>
          <span className="font-display text-2xl font-bold tabular-nums">
            {formatPeso(booking.total_centavos)}
          </span>
        </p>
        {booking.payment_method !== null && (
          <p className="text-slate-700">
            Paid with {PAYMENT_METHOD_LABELS[booking.payment_method]}
          </p>
        )}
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
    <li className="flex flex-col overflow-hidden rounded-2xl bg-brand-700 text-white">
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <span className="flex items-center gap-2 text-sm font-bold">
          <LogoMark tileColor="fill-white" markColor="stroke-brand-700" className="size-6" />
          Highland Liner
        </span>
        <PassField label="Date" value={formatShortDate(departureTime)} align="right" />
      </div>
      <div className="flex items-end justify-between gap-3 px-5 pt-4">
        <PassPlace label="From" name={getPlaceName(booking.from_stop.name)} />
        <PassPlace label="To" name={getPlaceName(booking.to_stop.name)} align="right" />
      </div>
      <div className="grid grid-cols-[auto_auto_1fr] gap-5 px-5 pt-4">
        <PassField label="Departs" value={formatTime(departureTime)} />
        <PassField label="Seat" value={String(ticket.seat_number)} />
        <PassField label="Class" value={booking.trip.bus_class_name} align="right" />
      </div>
      <div className="flex justify-between gap-3 px-5 pt-3 pb-5">
        <PassField label="Passenger" value={ticket.passenger_name} canWrap />
        <PassField
          label="Fare"
          value={PASSENGER_TYPE_LABELS[ticket.passenger_type]}
          align="right"
        />
      </div>
      <div className="flex flex-1 flex-col items-center bg-white px-5 pt-5 pb-4 text-slate-900">
        <QrCode value={qrValue} className="size-40" />
        <p className="mt-2 text-sm font-semibold tracking-widest text-slate-700">
          {booking.reference} · Seat {ticket.seat_number}
        </p>
        {ticket.passenger_type !== "regular" && (
          <p className="mt-3 w-full rounded-lg bg-amber-50 px-3 py-2 text-center font-medium text-amber-900">
            {DISCOUNT_ID_HINTS[ticket.passenger_type]}
          </p>
        )}
      </div>
    </li>
  );
}

type PassFieldProps = {
  label: string;
  value: string;
  align?: "left" | "right";
  canWrap?: boolean;
};

function PassField({ label, value, align = "left", canWrap = false }: PassFieldProps) {
  return (
    <div className={`min-w-0 ${align === "right" ? "text-right" : ""}`}>
      <p className="text-sm text-brand-100">{label}</p>
      <p className={`font-semibold ${canWrap ? "break-words" : "truncate"}`}>{value}</p>
    </div>
  );
}

type PassPlaceProps = {
  label: string;
  name: string;
  align?: "left" | "right";
};

function PassPlace({ label, name, align = "left" }: PassPlaceProps) {
  return (
    <div className={`min-w-0 ${align === "right" ? "text-right" : ""}`}>
      <p className="text-sm text-brand-100">{label}</p>
      <p className="truncate font-display text-3xl leading-tight font-extrabold">{name}</p>
    </div>
  );
}

function CopyButton({ value }: { value: string }) {
  const [isCopied, setIsCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      setIsCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={isCopied ? "Copied" : `Copy booking reference ${value}`}
      className="-mx-2 -my-2 inline-flex min-h-12 items-center gap-1.5 rounded-lg px-2 font-semibold text-brand-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-600"
    >
      {isCopied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      <span aria-live="polite">{isCopied ? "Copied" : "Copy"}</span>
    </button>
  );
}
