import { Clock } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { DISCOUNT_PERCENT } from "#shared/prices";
import { type BookingLookupResponse, PAYMENT_METHODS, type PaymentMethod } from "#shared/schemas";
import { getPhilippineDate, PAYMENT_WINDOW_MINUTES } from "#shared/time";
import { BookingLoader, type BookingPageState } from "@/components/BookingLoader";
import {
  CheckoutPage,
  type CheckoutTrip,
  cardClassName,
  getTripDetails,
} from "@/components/Checkout";
import { PageMessage } from "@/components/PageMessage";
import { PageTitle } from "@/components/PageTitle";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCurrentTime } from "@/hooks/useCurrentTime";
import { useCancelBooking, usePayBooking } from "@/queries/bookings";
import { ARRIVE_EARLY_MINUTES, isPaymentOverdue } from "@/utils/bookings";
import { PAYMENT_METHOD_LABELS } from "@/utils/payments";
import { formatPeso } from "@/utils/prices";
import { forgetBooking } from "@/utils/savedBookings";
import { getPlaceName } from "@/utils/stops";
import { formatCountdown } from "@/utils/time";
import { getDepartureTime, getSearchPath } from "@/utils/trips";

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
  const cancel = useCancelBooking(booking.reference, contactEmail);
  const [method, setMethod] = useState<PaymentMethod>("gcash");
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false);
  const tripSearchPath = getSearchPath({
    from: booking.from_stop.slug,
    to: booking.to_stop.slug,
    date: getPhilippineDate(Date.parse(getDepartureTime(booking.trip))),
  });
  const searchAgainLink = (
    <Link
      to={tripSearchPath}
      className={buttonVariants({ size: "lg", className: "bg-brand-700 hover:bg-brand-800" })}
    >
      See trips that day
    </Link>
  );

  const ticketPath = `/bookings/${booking.reference}`;
  const pageState: BookingPageState = { contactEmail };
  const timeLeftMs = Date.parse(booking.payment_due_at) - now;

  if (booking.status === "confirmed") {
    return <Navigate to={ticketPath} replace state={pageState} />;
  }

  if (booking.status === "cancelled") {
    return (
      <PageMessage title="This booking is cancelled" action={searchAgainLink}>
        Its seats were released and nothing was charged.
      </PageMessage>
    );
  }

  if (isPaymentOverdue(booking, now)) {
    return (
      <PageMessage title="Time's up: your seats were released" action={searchAgainLink}>
        Booking {booking.reference} wasn't paid within {PAYMENT_WINDOW_MINUTES} minutes, so other
        travelers can now book those seats. Nothing was charged.
      </PageMessage>
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pay.mutate(method, {
      onSuccess: () => navigate(ticketPath, { replace: true, state: pageState }),
    });
  }

  const checkoutTrip: CheckoutTrip = {
    title: `${getPlaceName(booking.from_stop.name)} to ${getPlaceName(booking.to_stop.name)}`,
    details: getTripDetails(getDepartureTime(booking.trip), booking.trip.bus_class_name),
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
        <p
          className={`mt-3 flex items-center gap-3 rounded-xl px-4 py-3 ${
            isFewMinutesLeft
              ? "bg-amber-50 text-amber-900 ring-1 ring-amber-300"
              : "bg-brand-50 text-brand-900"
          }`}
        >
          <Clock size={20} className="shrink-0" aria-hidden="true" />
          <span>
            Your seats are held for{" "}
            <span role="timer" className="font-bold tabular-nums">
              {formatCountdown(timeLeftMs)}
            </span>
            . Pay before then to keep them.
          </span>
        </p>
      }
      trip={checkoutTrip}
      fareCentavos={booking.fare_centavos}
      passengers={booking.tickets}
      formId={FORM_ID}
      buttonLabel={payLabel}
      isButtonDisabled={pay.isPending}
      barLabel="Total"
      showSummaryFirst
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-6">
        <fieldset aria-labelledby="payment-method-heading" className={`min-w-0 ${cardClassName}`}>
          <h2
            id="payment-method-heading"
            className="border-b border-slate-200 px-5 py-4 text-lg font-semibold sm:px-6"
          >
            Pay with
          </h2>
          <ul>
            {PAYMENT_METHODS.map((option) => (
              <li key={option} className="border-t border-slate-200 first:border-t-0">
                <label className="flex min-h-14 cursor-pointer items-center gap-3 px-5 transition-colors hover:bg-slate-50 has-checked:bg-brand-50 sm:px-6">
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

        <section className={`px-5 py-5 sm:px-6 ${cardClassName}`}>
          <h2 className="text-lg font-semibold">Before you pay</h2>
          <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-slate-700 marker:text-slate-500">
            <li>
              Tickets can't be refunded or moved to another trip. If we cancel the trip, you get
              your money back in full.
            </li>
            <li>
              Be at {booking.from_stop.name} {ARRIVE_EARLY_MINUTES} minutes before departure. The
              bus leaves on time.
            </li>
            {booking.tickets.some((ticket) => ticket.passenger_type !== "regular") && (
              <li>
                Passengers with a {DISCOUNT_PERCENT}% discount must show a valid ID when boarding,
                or pay the difference.
              </li>
            )}
          </ul>
        </section>

        <div className="flex flex-col gap-2 text-sm text-slate-600">
          <p>We never ask you to pay by remittance or to a personal GCash or Maya number.</p>
          <p>This is a demo: no money is charged.</p>
        </div>

        <div className="border-t border-slate-300 pt-4">
          {isConfirmingCancel ? (
            <div className="flex flex-col items-start gap-3">
              <p className="text-slate-700">
                Release {booking.tickets.length === 1 ? "this seat" : "these seats"} so other
                travelers can book {booking.tickets.length === 1 ? "it" : "them"}?
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={cancel.isPending}
                  onClick={() =>
                    cancel.mutate(undefined, {
                      onSuccess: () => forgetBooking(booking.reference),
                    })
                  }
                >
                  {cancel.isPending ? "Releasing…" : "Yes, release"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={() => setIsConfirmingCancel(false)}
                >
                  Keep my seats
                </Button>
              </div>
              {cancel.isError && (
                <p role="alert" className="text-red-800">
                  {cancel.error.message}
                </p>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsConfirmingCancel(true)}
              className="-my-3 min-h-12 font-semibold text-slate-700 underline underline-offset-4 hover:text-slate-900"
            >
              I don't want these seats anymore
            </button>
          )}
        </div>
      </form>
    </CheckoutPage>
  );
}
