import { type FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { DISCOUNT_PERCENT } from "#shared/prices";
import type { BookingLookupResponse } from "#shared/schemas";
import { BookingLoader, type BookingPageState } from "@/components/BookingLoader";
import {
  ActionBar,
  CheckoutPage,
  CheckoutSummary,
  type CheckoutTrip,
  cardClassName,
  primaryButtonClassName,
} from "@/components/Checkout";
import { PageMessage } from "@/components/PageMessage";
import { PageTitle } from "@/components/PageTitle";
import { useCurrentTime } from "@/hooks/useCurrentTime";
import { usePayBooking } from "@/queries/bookings";
import { isPaymentOverdue } from "@/utils/bookings";
import { formatPeso } from "@/utils/prices";
import { getPlaceName } from "@/utils/stops";
import { formatCountdown, formatShortDate, formatTime } from "@/utils/time";
import { getDepartureTime } from "@/utils/trips";

type PaymentMethod = "gcash" | "maya" | "card";

const PAYMENT_METHODS: PaymentMethod[] = ["gcash", "maya", "card"];

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  gcash: "GCash",
  maya: "Maya",
  card: "Credit or debit card",
};

const FEW_MINUTES_LEFT_MS = 2 * 60 * 1000;

const FORM_ID = "payment-form";

export function PaymentPage() {
  return (
    <>
      <PageTitle title="Pay for your booking" />
      <BookingLoader>
        {(booking, contactEmail) => <Payment booking={booking} contactEmail={contactEmail} />}
      </BookingLoader>
    </>
  );
}

type PaymentProps = {
  booking: BookingLookupResponse;
  contactEmail: string;
};

function Payment({ booking, contactEmail }: PaymentProps) {
  const navigate = useNavigate();
  const now = useCurrentTime();
  const pay = usePayBooking(booking.reference, contactEmail);
  const [method, setMethod] = useState<PaymentMethod>("gcash");

  const ticketPath = `/bookings/${booking.reference}`;
  const pageState: BookingPageState = { contactEmail };
  const timeLeftMs = Date.parse(booking.payment_due_at) - now;

  if (booking.status === "confirmed") {
    return <Navigate to={ticketPath} replace state={pageState} />;
  }

  if (booking.status === "cancelled") {
    return (
      <PageMessage title="This booking is cancelled">
        Its seats are no longer held. You can search the trip again for open seats.
      </PageMessage>
    );
  }

  if (isPaymentOverdue(booking, now)) {
    return (
      <PageMessage title="Time's up: your seats were released">
        Booking {booking.reference} wasn't paid within 15 minutes, so other travelers can now book
        those seats. Nothing was charged.
      </PageMessage>
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pay.mutate(undefined, {
      onSuccess: () => navigate(ticketPath, { replace: true, state: pageState }),
    });
  }

  const departureTime = getDepartureTime(booking.trip);
  const checkoutTrip: CheckoutTrip = {
    title: `${getPlaceName(booking.from_stop.name)} to ${getPlaceName(booking.to_stop.name)}`,
    details: `${formatShortDate(departureTime)} · ${formatTime(departureTime)} · ${booking.trip.bus_class_name}`,
  };
  const payLabel = pay.isPending
    ? "Confirming your payment…"
    : `Pay ${formatPeso(booking.total_centavos)}`;
  const isFewMinutesLeft = timeLeftMs <= FEW_MINUTES_LEFT_MS;

  return (
    <CheckoutPage
      step={3}
      title="Pay for your booking"
      subtitle={
        <p role="timer" className="mt-1 text-slate-600">
          Your seats are held for{" "}
          <span
            className={`font-semibold tabular-nums ${isFewMinutesLeft ? "text-amber-700" : "text-slate-900"}`}
          >
            {formatCountdown(timeLeftMs)}
          </span>
          .
        </p>
      }
      trip={checkoutTrip}
      summary={
        <CheckoutSummary
          trip={checkoutTrip}
          fareCentavos={getFareFromTickets(booking.tickets)}
          passengers={booking.tickets}
          action={
            <button
              type="submit"
              form={FORM_ID}
              disabled={pay.isPending}
              className={`w-full ${primaryButtonClassName}`}
            >
              {payLabel}
            </button>
          }
        />
      }
      actionBar={
        <ActionBar
          label="Total"
          total={formatPeso(booking.total_centavos)}
          action={
            <button
              type="submit"
              form={FORM_ID}
              disabled={pay.isPending}
              className={primaryButtonClassName}
            >
              {payLabel}
            </button>
          }
        />
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-6">
        <fieldset aria-labelledby="payment-method-heading" className={`min-w-0 ${cardClassName}`}>
          <h2
            id="payment-method-heading"
            className="border-b border-slate-200 px-5 py-4 font-semibold sm:px-6"
          >
            Pay with
          </h2>
          <ul>
            {PAYMENT_METHODS.map((option) => (
              <li key={option} className="border-t border-slate-200 first:border-t-0">
                <label className="flex h-14 cursor-pointer items-center gap-3 px-5 sm:px-6">
                  <input
                    type="radio"
                    name="payment-method"
                    value={option}
                    checked={method === option}
                    onChange={() => setMethod(option)}
                    className="size-5 accent-brand-700"
                  />
                  <span className="font-medium">{PAYMENT_METHOD_LABELS[option]}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>

        {pay.isError && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {pay.error.message}
          </p>
        )}

        <div className="flex flex-col gap-2 text-sm text-slate-600">
          <p>We never ask you to pay by remittance or to a personal GCash or Maya number.</p>
          <p>This is a demo: no money is charged.</p>
        </div>
      </form>
    </CheckoutPage>
  );
}

function getFareFromTickets(tickets: BookingLookupResponse["tickets"]): number {
  const regularTicket = tickets.find((ticket) => ticket.passenger_type === "regular");

  if (regularTicket !== undefined) {
    return regularTicket.price_centavos;
  }

  const firstPrice = tickets[0]?.price_centavos ?? 0;
  return Math.round((firstPrice * 100) / (100 - DISCOUNT_PERCENT));
}
