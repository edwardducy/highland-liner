import { Clock, ShieldCheck } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import type { BookingLookupResponse } from "#shared/schemas";
import { BookingLoader, type BookingPageState } from "@/components/BookingLoader";
import { BookingSummary } from "@/components/BookingSummary";
import { PageMessage } from "@/components/PageMessage";
import { PageTitle } from "@/components/PageTitle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCurrentTime } from "@/hooks/useCurrentTime";
import { usePayBooking } from "@/queries/bookings";
import { isPaymentOverdue } from "@/utils/bookings";
import { formatPeso } from "@/utils/prices";
import { formatCountdown } from "@/utils/time";

type PaymentMethod = "gcash" | "maya" | "card";

const PAYMENT_METHODS: PaymentMethod[] = ["gcash", "maya", "card"];

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  gcash: "GCash",
  maya: "Maya",
  card: "Credit or debit card",
};

const FEW_MINUTES_LEFT_MS = 2 * 60 * 1000;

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

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-4">
      <div>
        <h1 className="text-2xl font-bold">Pay for your booking</h1>
        <p className="text-slate-700">Booking reference {booking.reference}</p>
      </div>

      <p
        role="timer"
        className={`flex items-center gap-2 rounded-xl px-4 py-3 font-semibold ${
          timeLeftMs <= FEW_MINUTES_LEFT_MS
            ? "bg-amber-100 text-amber-900"
            : "bg-brand-50 text-brand-900"
        }`}
      >
        <Clock size={20} aria-hidden="true" />
        Your seats are held for {formatCountdown(timeLeftMs)}
      </p>

      <BookingSummary booking={booking} totalLabel="Total to pay" />

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-lg font-bold">Pay with</legend>
              {PAYMENT_METHODS.map((option) => (
                <label
                  key={option}
                  className="flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 ring-1 ring-slate-300 has-checked:bg-brand-50 has-checked:ring-2 has-checked:ring-brand-600"
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value={option}
                    checked={method === option}
                    onChange={() => setMethod(option)}
                    className="size-4 accent-brand-600"
                  />
                  <span className="font-medium">{PAYMENT_METHOD_LABELS[option]}</span>
                </label>
              ))}
            </fieldset>

            <p className="text-sm text-slate-600">
              No booking fees. Tickets can't be refunded, unless we cancel the trip: then you get
              your money back in full.
            </p>
            <p className="text-sm text-slate-600">
              This is a demo: no money is charged. Pressing Pay confirms the booking right away.
            </p>

            {pay.isError && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                {pay.error.message}
              </p>
            )}

            <Button type="submit" disabled={pay.isPending}>
              {pay.isPending
                ? "Confirming your payment…"
                : `Pay ${formatPeso(booking.total_centavos)} with ${PAYMENT_METHOD_LABELS[method]}`}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="flex items-start gap-2 text-sm text-slate-700">
        <ShieldCheck size={20} className="shrink-0 text-green-700" aria-hidden="true" />
        We never ask you to pay by remittance or to send money to a personal GCash or Maya number.
        Pay only on this site.
      </p>
    </div>
  );
}
