import { type FormEvent, type ReactNode, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { BOOKING_REFERENCE_PREFIX } from "#shared/references";
import {
  BookingContactSchema,
  type BookingLookupResponse,
  BookingReferenceParamsSchema,
} from "#shared/schemas";
import { cardClassName } from "@/components/Checkout";
import { Field, inputClassName } from "@/components/Field";
import { PageMessage } from "@/components/PageMessage";
import { Button } from "@/components/ui/button";
import { BookingNotFoundError, useBooking } from "@/queries/bookings";

export type BookingPageState = { contactEmail: string };

function getContactEmailFromState(state: unknown): string | undefined {
  if (typeof state === "object" && state !== null && "contactEmail" in state) {
    return typeof state.contactEmail === "string" ? state.contactEmail : undefined;
  }

  return undefined;
}

type BookingLoaderProps = {
  children: (booking: BookingLookupResponse, contactEmail: string) => ReactNode;
};

export function BookingLoader({ children }: BookingLoaderProps) {
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const referenceParams = BookingReferenceParamsSchema.safeParse({ reference: params.reference });
  const contactEmail = getContactEmailFromState(location.state);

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
          initialEmail={contactEmail}
          initialError={booking.error.message}
        />
      );
    }

    return (
      <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-8">
        <p className="text-slate-700">{booking.error.message}</p>
        <Button variant="outline" size="lg" onClick={() => booking.refetch()}>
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
  initialEmail?: string;
  initialError?: string;
};

function EmailForm({ reference, onSubmit, initialEmail = "", initialError }: EmailFormProps) {
  const [email, setEmail] = useState(initialEmail);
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
      <div className={`p-5 sm:p-6 ${cardClassName}`}>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
          <h1 className="font-display text-2xl font-bold tracking-tight">Booking {reference}</h1>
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
          <Button type="submit" size="lg" className="mt-1 bg-brand-700 hover:bg-brand-800">
            Show booking
          </Button>
        </form>
      </div>
    </div>
  );
}
