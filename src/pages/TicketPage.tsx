import { CircleCheck, MapPin } from "lucide-react";
import { Link } from "react-router";
import type { BookingLookupResponse, BookingStop } from "#shared/schemas";
import { BookingLoader, type BookingPageState } from "../components/BookingLoader";
import { BookingSummary } from "../components/BookingSummary";
import { Card } from "../components/Card";
import { PageMessage } from "../components/PageMessage";
import { PageTitle } from "../components/PageTitle";
import { useCurrentTime } from "../hooks/useCurrentTime";
import { formatTime } from "../utils/dates";

const ARRIVE_EARLY_MINUTES = 30;
const MINUTE_MS = 60 * 1000;

export function TicketPage() {
  return (
    <>
      <PageTitle title="Your ticket" />
      <BookingLoader>
        {(booking, contactEmail) => <Ticket booking={booking} contactEmail={contactEmail} />}
      </BookingLoader>
    </>
  );
}

type TicketProps = {
  booking: BookingLookupResponse;
  contactEmail: string;
};

function Ticket({ booking, contactEmail }: TicketProps) {
  const now = useCurrentTime();
  const isPaymentTimeUp = Date.parse(booking.payment_due_at) <= now;

  if (booking.status === "cancelled") {
    return (
      <PageMessage title="This booking is cancelled">
        Booking {booking.reference} is no longer valid for boarding.
      </PageMessage>
    );
  }

  if (booking.status === "expired" || (booking.status === "pending_payment" && isPaymentTimeUp)) {
    return (
      <PageMessage title="This booking wasn't paid in time">
        The seats for booking {booking.reference} were released. Nothing was charged.
      </PageMessage>
    );
  }

  if (booking.status === "pending_payment") {
    const pageState: BookingPageState = { contactEmail };

    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-4">
        <div>
          <h1 className="text-2xl font-bold">Booking {booking.reference} isn't paid yet</h1>
          <p className="text-slate-700">Your seats are held until you pay or the time runs out.</p>
        </div>
        <Link
          to={`/bookings/${booking.reference}/payment`}
          state={pageState}
          className="rounded-xl bg-brand-600 px-4 py-3 text-center font-semibold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Continue to payment
        </Link>
        <BookingSummary booking={booking} totalLabel="Total to pay" />
      </div>
    );
  }

  return <ConfirmedTicket booking={booking} />;
}

function ConfirmedTicket({ booking }: { booking: BookingLookupResponse }) {
  const { trip } = booking;
  const isCancelled = trip.status === "cancelled";
  const isDelayed =
    trip.estimated_departure_at !== null &&
    trip.estimated_departure_at !== trip.scheduled_departure_at;
  const beThereByMs = Date.parse(trip.scheduled_departure_at) - ARRIVE_EARLY_MINUTES * MINUTE_MS;

  return (
    <div>
      <section className="bg-gradient-to-br from-brand-700 to-brand-900 py-6 text-white">
        <div className="mx-auto max-w-2xl px-4">
          <p className="flex items-center gap-2 font-semibold text-brand-100">
            <CircleCheck size={20} aria-hidden="true" />
            Booking confirmed
          </p>
          <h1 className="mt-1">
            <span className="block text-sm text-brand-100">Booking reference</span>
            <span className="text-4xl font-bold tracking-wider">{booking.reference}</span>
          </h1>
          <p className="mt-2 text-brand-100">
            Show this page to the conductor when you board. No need to print it.
          </p>
        </div>
      </section>

      <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-4">
        {isCancelled && (
          <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-red-800">
            <p className="font-semibold">This trip is cancelled. Don't go to the terminal.</p>
            {trip.remarks !== null && <p>{trip.remarks}</p>}
            <p className="mt-1 text-sm">You'll get your money back in full.</p>
          </div>
        )}

        {!isCancelled && isDelayed && trip.estimated_departure_at !== null && (
          <div className="rounded-xl bg-amber-50 px-4 py-3 text-amber-900">
            <p className="font-semibold">
              Delayed: now leaves {formatTime(trip.estimated_departure_at)}.
            </p>
            {trip.remarks !== null && <p>{trip.remarks}</p>}
          </div>
        )}

        {!isCancelled && (
          <Card className="flex flex-col gap-2">
            <p className="font-semibold">
              Be at {booking.from_stop.name} by {formatTime(new Date(beThereByMs).toISOString())}
            </p>
            <p className="text-sm text-slate-600">
              That's {ARRIVE_EARLY_MINUTES} minutes before departure. Bring a valid ID for any
              discounted fare.
            </p>
            <p className="flex items-start gap-2 text-sm text-slate-700">
              <MapPin size={18} className="shrink-0 text-brand-700" aria-hidden="true" />
              {booking.from_stop.address}
            </p>
            <a
              href={getMapLink(booking.from_stop)}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-brand-700 underline"
            >
              Open in Google Maps
            </a>
          </Card>
        )}

        <BookingSummary booking={booking} totalLabel="Total paid" />

        <p className="text-sm text-slate-600">
          To open this ticket again, use{" "}
          <Link to="/find-booking" className="font-semibold text-brand-700 underline">
            Find my booking
          </Link>{" "}
          with {booking.reference} and your email.
        </p>
      </div>
    </div>
  );
}

function getMapLink(stop: BookingStop): string {
  return `https://www.google.com/maps/search/?api=1&query=${stop.latitude},${stop.longitude}`;
}
