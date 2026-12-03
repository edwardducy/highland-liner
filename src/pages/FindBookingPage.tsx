import { useQueryClient } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router";
import { BOOKING_REFERENCE_PREFIX } from "#shared/references";
import { BookingContactSchema, BookingReferenceParamsSchema } from "#shared/schemas";
import type { BookingPageState } from "@/components/BookingLoader";
import { cardClassName } from "@/components/Checkout";
import { Field, inputClassName } from "@/components/Field";
import { PageTitle } from "@/components/PageTitle";
import { Button } from "@/components/ui/button";
import { bookingQueryOptions } from "@/queries/bookings";
import { getSavedBookings, type SavedBooking } from "@/utils/savedBookings";
import { formatShortDate, formatTime } from "@/utils/time";

type FieldErrors = {
  reference?: string;
  email?: string;
};

export function FindBookingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const referenceResult = BookingReferenceParamsSchema.safeParse({
      reference: `${BOOKING_REFERENCE_PREFIX}${reference.trim()}`,
    });
    const emailResult = BookingContactSchema.safeParse({ contact_email: email });

    if (!referenceResult.success || !emailResult.success) {
      setErrors({
        reference: referenceResult.error?.issues[0]?.message,
        email: emailResult.error?.issues[0]?.message,
      });
      return;
    }

    const validReference = referenceResult.data.reference;
    const contactEmail = emailResult.data.contact_email;

    setIsSearching(true);

    try {
      await queryClient.fetchQuery(bookingQueryOptions(validReference, contactEmail));
      const state: BookingPageState = { contactEmail };
      navigate(`/bookings/${validReference}`, { state });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Something went wrong");
      setIsSearching(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 pt-10 pb-20 sm:pt-16">
      <PageTitle title="Find my booking" />
      <h1 className="font-display text-2xl font-bold tracking-tight">Find my booking</h1>
      <p className="mt-1 text-slate-600">
        See your ticket, pay for a booking you started, or check if your trip is delayed.
      </p>

      <SavedBookings />

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`mt-6 flex flex-col gap-4 p-5 sm:p-6 ${cardClassName}`}
      >
        <Field id="reference" label="Booking reference" error={errors.reference}>
          <div className={prefixedInputClassName}>
            <span className="pl-3.5 font-medium text-slate-600">{BOOKING_REFERENCE_PREFIX}</span>
            <input
              id="reference"
              autoCapitalize="characters"
              autoComplete="off"
              value={reference}
              onChange={(event) => {
                setReference(removeReferencePrefix(event.target.value));
                setErrors({ ...errors, reference: undefined });
              }}
              aria-invalid={errors.reference !== undefined}
              aria-describedby={errors.reference !== undefined ? "reference-error" : undefined}
              className="h-full min-w-0 flex-1 bg-transparent pr-3.5 pl-0.5 text-base tracking-wider uppercase outline-none"
            />
          </div>
        </Field>
        <Field id="contact-email" label="Email used when booking" error={errors.email}>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors({ ...errors, email: undefined });
            }}
            aria-invalid={errors.email !== undefined}
            aria-describedby={errors.email !== undefined ? "contact-email-error" : undefined}
            className={inputClassName}
          />
        </Field>

        {submitError !== null && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-semibold text-red-800"
          >
            {submitError}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          disabled={isSearching}
          className="mt-1 w-full bg-brand-700 hover:bg-brand-800"
        >
          {isSearching ? "Looking for your booking…" : "Find booking"}
        </Button>
      </form>
    </div>
  );
}

const prefixedInputClassName =
  "flex h-12 w-full items-center rounded-xl border border-slate-500 bg-white text-slate-900 transition-colors focus-within:border-brand-600 focus-within:ring-3 focus-within:ring-brand-600/20 has-aria-invalid:border-red-600 has-aria-invalid:ring-3 has-aria-invalid:ring-red-600/15";

function removeReferencePrefix(input: string): string {
  const upperCased = input.trimStart().toUpperCase();

  if (upperCased.startsWith(BOOKING_REFERENCE_PREFIX)) {
    return upperCased.slice(BOOKING_REFERENCE_PREFIX.length);
  }

  return upperCased;
}

function SavedBookings() {
  const [savedBookings] = useState(getSavedBookings);

  if (savedBookings.length === 0) {
    return null;
  }

  return (
    <section className="mt-6">
      <h2 className="font-semibold">On this device</h2>
      <ul className={`mt-2 overflow-hidden ${cardClassName}`}>
        {savedBookings.map((booking) => (
          <li key={booking.reference} className="border-t border-slate-200 first:border-t-0">
            <SavedBookingLink booking={booking} />
          </li>
        ))}
      </ul>
      <p className="mt-6 font-semibold">Or look up another booking</p>
    </section>
  );
}

function SavedBookingLink({ booking }: { booking: SavedBooking }) {
  const state: BookingPageState = { contactEmail: booking.contactEmail };

  return (
    <Link
      to={`/bookings/${booking.reference}`}
      state={state}
      className="flex min-h-16 items-center justify-between gap-3 px-5 py-3 hover:bg-brand-50/60"
    >
      <span className="min-w-0">
        <span className="block font-semibold">{booking.title}</span>
        <span className="block text-sm text-slate-600">
          {formatShortDate(booking.departureAt)} · {formatTime(booking.departureAt)} ·{" "}
          {booking.reference}
        </span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-brand-700" aria-hidden="true" />
    </Link>
  );
}
