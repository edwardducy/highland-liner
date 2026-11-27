import { type FormEvent, type ReactNode, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { BOOKING_REFERENCE_PREFIX } from "#shared/references";
import {
  BookingContactSchema,
  type BookingLookupResponse,
  BookingReferenceParamsSchema,
} from "#shared/schemas";
import { Field, inputClassName } from "@/components/Field";
import { PageMessage } from "@/components/PageMessage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookingNotFoundError, useBooking } from "@/queries/bookings";

export type BookingPageState = { contactEmail: string };

type BookingLoaderProps = {
  children: (booking: BookingLookupResponse, contactEmail: string) => ReactNode;
};

export function BookingLoader({ children }: BookingLoaderProps) {
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const referenceParams = BookingReferenceParamsSchema.safeParse({ reference: params.reference });
  const pageState = location.state as BookingPageState | null;
  const contactEmail = pageState?.contactEmail;

  if (!referenceParams.success) {
    return (
      <PageMessage title="This booking link isn't right">
        Booking references look like {BOOKING_REFERENCE_PREFIX}7K2MX.
      </PageMessage>
    );
  }

  const reference = referenceParams.data.reference;

  function saveContactEmail(email: string) {
    const state: BookingPageState = { contactEmail: email };
    navigate(location.pathname, { replace: true, state });
  }

  if (contactEmail === undefined) {
    return <EmailForm reference={reference} onSubmit={saveContactEmail} />;
  }

  return (
    <LoadedBooking
      reference={reference}
      contactEmail={contactEmail}
      onChangeEmail={saveContactEmail}
    >
      {children}
    </LoadedBooking>
  );
}

type LoadedBookingProps = {
  reference: string;
  contactEmail: string;
  onChangeEmail: (email: string) => void;
  children: BookingLoaderProps["children"];
};

function LoadedBooking({ reference, contactEmail, onChangeEmail, children }: LoadedBookingProps) {
  const booking = useBooking(reference, contactEmail);

  if (booking.isPending) {
    return <p className="py-12 text-center text-slate-600">Loading your booking…</p>;
  }

  if (booking.isError) {
    if (booking.error instanceof BookingNotFoundError) {
      return (
        <EmailForm
          key={contactEmail}
          reference={reference}
          onSubmit={onChangeEmail}
          initialError={booking.error.message}
        />
      );
    }

    return (
      <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-8">
        <p className="text-slate-700">{booking.error.message}</p>
        <Button variant="outline" onClick={() => booking.refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return children(booking.data, contactEmail);
}

type EmailFormProps = {
  reference: string;
  onSubmit: (email: string) => void;
  initialError?: string;
};

function EmailForm({ reference, onSubmit, initialError }: EmailFormProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(initialError);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = BookingContactSchema.safeParse({ contact_email: email });

    if (!result.success) {
      setError(result.error.issues[0]?.message);
      return;
    }

    onSubmit(result.data.contact_email);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
            <h1 className="text-xl font-bold">Booking {reference}</h1>
            <p className="text-slate-700">
              To keep your booking private, enter the email used when booking.
            </p>
            <Field id="contact-email" label="Email" error={error}>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError(undefined);
                }}
                aria-invalid={error !== undefined}
                aria-describedby={error !== undefined ? "contact-email-error" : undefined}
                className={inputClassName}
              />
            </Field>
            <Button type="submit">Show booking</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
