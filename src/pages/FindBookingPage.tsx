import { useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router";
import { BOOKING_REFERENCE_PREFIX } from "#shared/references";
import { BookingContactSchema, BookingReferenceParamsSchema } from "#shared/schemas";
import type { BookingPageState } from "@/components/BookingLoader";
import { Field, inputClassName } from "@/components/Field";
import { PageTitle } from "@/components/PageTitle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { bookingQueryOptions } from "@/queries/bookings";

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
      reference: addReferencePrefix(reference),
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
    <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-8">
      <PageTitle title="Find my booking" />
      <div>
        <h1 className="text-2xl font-bold">Find my booking</h1>
        <p className="text-slate-700">
          See your ticket, pay for a booking you started, or check if your trip is delayed.
        </p>
      </div>

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
            <Field id="reference" label="Booking reference" error={errors.reference}>
              <input
                id="reference"
                autoCapitalize="characters"
                autoComplete="off"
                placeholder={`${BOOKING_REFERENCE_PREFIX}7K2MX`}
                value={reference}
                onChange={(event) => {
                  setReference(event.target.value);
                  setErrors({ ...errors, reference: undefined });
                }}
                aria-invalid={errors.reference !== undefined}
                className={inputClassName}
              />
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
                className={inputClassName}
              />
            </Field>

            {submitError !== null && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                {submitError}
              </p>
            )}

            <Button type="submit" disabled={isSearching}>
              {isSearching ? "Looking for your booking…" : "Find booking"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-sm text-slate-600">
        Your booking reference starts with {BOOKING_REFERENCE_PREFIX} and is shown on your ticket.
      </p>
    </div>
  );
}

function addReferencePrefix(input: string): string {
  const reference = input.trim().toUpperCase();

  if (reference.startsWith(BOOKING_REFERENCE_PREFIX)) {
    return reference;
  }

  return `${BOOKING_REFERENCE_PREFIX}${reference}`;
}
