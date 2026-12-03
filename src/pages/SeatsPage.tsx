import { IdCard } from "lucide-react";
import {
  type FormEvent,
  type MouseEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { DISCOUNT_PERCENT, getTicketPrice } from "#shared/prices";
import {
  CreateBookingRequestSchema,
  MAX_SEATS_PER_BOOKING,
  PASSENGER_TYPES,
  type PassengerType,
  type SeatLayout,
  TripIdParamsSchema,
  type TripSearchResult,
  TripStopsQuerySchema,
} from "#shared/schemas";
import { getPhilippineDate, PAYMENT_WINDOW_MINUTES } from "#shared/time";
import type { BookingPageState } from "@/components/BookingLoader";
import {
  CheckoutPage,
  type CheckoutTrip,
  cardClassName,
  getSeatsLabel,
  getTripDetails,
} from "@/components/Checkout";
import { describedBy, Field, inputClassName } from "@/components/Field";
import { PageMessage } from "@/components/PageMessage";
import { PageTitle } from "@/components/PageTitle";
import { SeatLegend, SeatMap } from "@/components/SeatMap";
import { Button, buttonVariants } from "@/components/ui/button";
import { ApiError, useCreateBooking } from "@/queries/bookings";
import { useStops } from "@/queries/stops";
import { useTripDetails, useTripSeats } from "@/queries/trips";
import { DISCOUNT_ID_HINTS, PASSENGER_TYPE_LABELS } from "@/utils/passengers";
import { formatPeso } from "@/utils/prices";
import { saveBooking } from "@/utils/savedBookings";
import { getPlaceName, getStopName } from "@/utils/stops";
import { getDepartureTime, getSearchPath } from "@/utils/trips";

type Passenger = {
  seat_number: number;
  passenger_name: string;
  passenger_type: PassengerType;
};

type ContactField = "contact_name" | "contact_mobile" | "contact_email";

type FormErrors = {
  contact_name?: string;
  contact_mobile?: string;
  contact_email?: string;
  passengerNames: Record<number, string | undefined>;
};

const EMPTY_ERRORS: FormErrors = { passengerNames: {} };

type Step = 1 | 2;

const FORM_ID = "booking-form";

const primaryLinkClassName = buttonVariants({
  size: "lg",
  className: "bg-brand-700 hover:bg-brand-800",
});
const DETAILS_STEP_PARAM = "details";

type DetailsStepState = { cameFromSeats: true };

function cameFromSeats(state: unknown): boolean {
  return typeof state === "object" && state !== null && "cameFromSeats" in state;
}

export function SeatsPage() {
  const params = useParams();
  const [searchParams] = useSearchParams();

  const tripParams = TripIdParamsSchema.safeParse({ tripId: params.tripId });
  const stopsQuery = TripStopsQuerySchema.safeParse({
    from: searchParams.get("from") ?? "",
    to: searchParams.get("to") ?? "",
  });

  if (!tripParams.success || !stopsQuery.success) {
    return <PageMessage title="This trip link isn't complete" />;
  }

  return (
    <SeatSelection
      tripId={tripParams.data.tripId}
      from={stopsQuery.data.from}
      to={stopsQuery.data.to}
    />
  );
}

type SeatSelectionProps = {
  tripId: number;
  from: string;
  to: string;
};

function SeatSelection({ tripId, from, to }: SeatSelectionProps) {
  const trip = useTripDetails(tripId, from, to);
  const seats = useTripSeats(tripId);

  if (trip.isPending || seats.isPending) {
    return (
      <>
        <PageTitle title="Choose your seats" />
        <p className="py-12 text-center text-slate-600">Loading the bus…</p>
      </>
    );
  }

  if (trip.isError || seats.isError) {
    const message = trip.error?.message ?? seats.error?.message;

    return (
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-3 px-4 py-8">
        <PageTitle title="Choose your seats" />
        <p className="text-slate-700">{message}</p>
        <Button
          variant="outline"
          onClick={() => {
            trip.refetch();
            seats.refetch();
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  return (
    <BookingForm
      trip={trip.data}
      from={from}
      to={to}
      layout={seats.data.layout}
      takenSeats={seats.data.taken_seats}
    />
  );
}

type BookingFormProps = {
  trip: TripSearchResult;
  from: string;
  to: string;
  layout: SeatLayout;
  takenSeats: number[];
};

function BookingForm({ trip, from, to, layout, takenSeats }: BookingFormProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const stops = useStops();
  const booking = useCreateBooking(trip.id);

  const [passengers, setPassengers] = useState<Passenger[]>([]);
  const [contactName, setContactName] = useState<string | null>(null);
  const [contactMobile, setContactMobile] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);
  const [failedSubmitCount, setFailedSubmitCount] = useState(0);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (failedSubmitCount > 0) {
      errorSummaryRef.current?.focus();
    }
  }, [failedSubmitCount]);

  const searchPath = getSearchPath({
    from,
    to,
    date: getPhilippineDate(Date.parse(trip.scheduled_departure_at)),
  });
  const fromPlace = getPlaceName(getStopName(stops.data, from));
  const toPlace = getPlaceName(getStopName(stops.data, to));
  const checkoutTrip: CheckoutTrip = {
    title: `${fromPlace} to ${toPlace}`,
    details: getTripDetails(getDepartureTime(trip), trip.bus_class_name),
    changePath: searchPath,
  };

  const step: Step =
    searchParams.get("step") === DETAILS_STEP_PARAM && passengers.length > 0 ? 2 : 1;
  const shownContactName = contactName ?? passengers[0]?.passenger_name ?? "";

  if (!trip.is_booking_open) {
    return (
      <PageMessage
        title="Booking is closed for this trip"
        action={
          <Link to={searchPath} className={primaryLinkClassName}>
            See other trips that day
          </Link>
        }
      >
        Online booking closes {PAYMENT_WINDOW_MINUTES} minutes before departure.
      </PageMessage>
    );
  }

  function clearContactError(field: ContactField) {
    if (errors[field] !== undefined) {
      setErrors({ ...errors, [field]: undefined });
    }
  }

  function clearPassengerNameError(seatNumber: number) {
    const isContactNameShared = contactName === null && passengers[0]?.seat_number === seatNumber;
    const hasContactNameError = isContactNameShared && errors.contact_name !== undefined;

    if (errors.passengerNames[seatNumber] !== undefined || hasContactNameError) {
      setErrors({
        ...errors,
        contact_name: hasContactNameError ? undefined : errors.contact_name,
        passengerNames: { ...errors.passengerNames, [seatNumber]: undefined },
      });
    }
  }

  function toggleSeat(seatNumber: number) {
    const isSelected = passengers.some((passenger) => passenger.seat_number === seatNumber);

    if (isSelected) {
      setPassengers(passengers.filter((passenger) => passenger.seat_number !== seatNumber));
      return;
    }

    if (passengers.length >= MAX_SEATS_PER_BOOKING) {
      return;
    }

    const newPassenger: Passenger = {
      seat_number: seatNumber,
      passenger_name: "",
      passenger_type: "regular",
    };
    const updated = [...passengers, newPassenger];
    updated.sort((first, second) => first.seat_number - second.seat_number);
    setPassengers(updated);
  }

  function updatePassenger(seatNumber: number, changes: Partial<Passenger>) {
    setPassengers(
      passengers.map((passenger) =>
        passenger.seat_number === seatNumber ? { ...passenger, ...changes } : passenger,
      ),
    );
  }

  function goToDetails() {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("step", DETAILS_STEP_PARAM);
    const state: DetailsStepState = { cameFromSeats: true };
    setSearchParams(nextParams, { state });
  }

  function goBackToSeats() {
    booking.reset();

    if (cameFromSeats(location.state)) {
      navigate(-1);
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("step");
    setSearchParams(nextParams, { replace: true });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (step === 1) {
      goToDetails();
      return;
    }

    const request = {
      trip_id: trip.id,
      from,
      to,
      contact_name: shownContactName,
      contact_mobile: contactMobile,
      contact_email: contactEmail,
      passengers,
    };

    const result = CreateBookingRequestSchema.safeParse(request);

    if (!result.success) {
      setErrors(mapBookingIssues(result.error.issues, passengers));
      setFailedSubmitCount(failedSubmitCount + 1);
      return;
    }

    setErrors(EMPTY_ERRORS);
    booking.mutate(result.data, {
      onSuccess: (reference) => {
        saveBooking({
          reference,
          contactEmail: result.data.contact_email,
          title: checkoutTrip.title,
          departureAt: getDepartureTime(trip),
        });
        const state: BookingPageState = { contactEmail: result.data.contact_email };
        navigate(`/bookings/${reference}/payment`, { state, replace: true });
      },
      onError: (error) => {
        if (error instanceof ApiError && error.code === "seat_taken") {
          goBackToSeats();
        }
      },
    });
  }

  const selectedSeats = passengers.map((passenger) => passenger.seat_number);
  const lostSeats = selectedSeats.filter((seatNumber) => takenSeats.includes(seatNumber));
  const title = step === 1 ? "Choose your seats" : "Passenger details";
  const errorList = getErrorList(errors, passengers);
  let buttonLabel = "Continue";

  if (step === 1 && passengers.length === 0) {
    buttonLabel = "Choose a seat";
  } else if (step === 2) {
    buttonLabel = booking.isPending ? "Holding your seats…" : "Continue to payment";
  }

  let barLabel = "No seats chosen";

  if (passengers.length > 0) {
    barLabel =
      step === 1
        ? getSeatsLabel(selectedSeats)
        : `${passengers.length} ${passengers.length === 1 ? "seat" : "seats"}`;
  }

  return (
    <CheckoutPage
      step={step}
      title={title}
      trip={checkoutTrip}
      fareCentavos={trip.price_centavos}
      passengers={passengers}
      formId={FORM_ID}
      buttonLabel={buttonLabel}
      isButtonDisabled={passengers.length === 0 || lostSeats.length > 0 || booking.isPending}
      barLabel={barLabel}
      onGoBack={goBackToSeats}
    >
      <PageTitle title={step === 2 && errorList.length > 0 ? `Error: ${title}` : title} />
      <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col gap-6">
        {step === 1 ? (
          <section aria-label="Seat map" className={cardClassName}>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-slate-200 px-5 py-4 sm:px-6">
              <p className="text-slate-700">
                <span className="font-semibold text-slate-900">
                  {layout.seat_count - takenSeats.length}
                </span>{" "}
                of {layout.seat_count} seats open
              </p>
              <SeatLegend />
            </div>
            {lostSeats.length > 0 && (
              <p
                role="alert"
                className="border-b border-red-200 bg-red-50 px-5 py-3 font-semibold text-red-800 sm:px-6"
              >
                {getSeatsLabel(lostSeats)} {lostSeats.length === 1 ? "was" : "were"} just taken by
                someone else. Tap {lostSeats.length === 1 ? "it" : "them"} to remove, then choose
                another seat.
              </p>
            )}
            {passengers.length >= MAX_SEATS_PER_BOOKING && (
              <p className="border-b border-slate-200 bg-slate-50 px-5 py-3 text-slate-700 sm:px-6">
                You can book up to {MAX_SEATS_PER_BOOKING} seats at a time.
              </p>
            )}
            <div className="px-2 py-6 sm:px-6">
              <SeatMap
                layout={layout}
                takenSeats={takenSeats}
                selectedSeats={selectedSeats}
                canAddSeats={passengers.length < MAX_SEATS_PER_BOOKING}
                onToggleSeat={toggleSeat}
              />
            </div>
          </section>
        ) : (
          <>
            {errorList.length > 0 && (
              <ErrorSummary items={errorList} summaryRef={errorSummaryRef} />
            )}

            <p className="text-slate-700">All fields are required.</p>

            {passengers.map((passenger, index) => (
              <PassengerFields
                key={passenger.seat_number}
                number={index + 1}
                fareCentavos={trip.price_centavos}
                passenger={passenger}
                error={errors.passengerNames[passenger.seat_number]}
                onChange={(changes) => {
                  updatePassenger(passenger.seat_number, changes);
                  clearPassengerNameError(passenger.seat_number);
                }}
              />
            ))}

            <section aria-labelledby="contact-heading" className={cardClassName}>
              <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
                <h2 id="contact-heading" className="text-lg font-semibold">
                  Contact details
                </h2>
                <p className="text-slate-600">
                  Who we contact if the trip is delayed or cancelled.
                </p>
              </div>
              <div className="flex flex-col gap-5 px-5 py-5 sm:px-6">
                <Field id="contact-name" label="Full name" error={errors.contact_name}>
                  <input
                    id="contact-name"
                    autoComplete="name"
                    value={shownContactName}
                    onChange={(event) => {
                      setContactName(event.target.value);
                      clearContactError("contact_name");
                    }}
                    aria-invalid={errors.contact_name !== undefined}
                    aria-describedby={describedBy("contact-name", false, errors.contact_name)}
                    className={inputClassName}
                  />
                </Field>
                <Field
                  id="contact-mobile"
                  label="Mobile number"
                  hint="We'll text you if your trip changes. For example, 0917 123 4567."
                  error={errors.contact_mobile}
                >
                  <input
                    id="contact-mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    value={formatMobileNumber(contactMobile)}
                    onChange={(event) => {
                      setContactMobile(event.target.value.replace(/\D/g, "").slice(0, 11));
                      clearContactError("contact_mobile");
                    }}
                    aria-invalid={errors.contact_mobile !== undefined}
                    aria-describedby={describedBy("contact-mobile", true, errors.contact_mobile)}
                    className={`${inputClassName} sm:max-w-64`}
                  />
                </Field>
                <Field
                  id="contact-email"
                  label="Email"
                  hint="With your booking reference, it opens your ticket again."
                  error={errors.contact_email}
                >
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    value={contactEmail}
                    onChange={(event) => {
                      setContactEmail(event.target.value);
                      clearContactError("contact_email");
                    }}
                    aria-invalid={errors.contact_email !== undefined}
                    aria-describedby={describedBy("contact-email", true, errors.contact_email)}
                    className={inputClassName}
                  />
                </Field>
              </div>
            </section>

            {booking.isError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-semibold text-red-800"
              >
                {booking.error.message}
              </p>
            )}
          </>
        )}
      </form>
    </CheckoutPage>
  );
}

type ErrorItem = {
  fieldId: string;
  message: string;
};

function ErrorSummary({
  items,
  summaryRef,
}: {
  items: ErrorItem[];
  summaryRef: RefObject<HTMLDivElement | null>;
}) {
  function focusField(event: MouseEvent<HTMLAnchorElement>, fieldId: string) {
    event.preventDefault();
    const field = document.getElementById(fieldId);
    field?.scrollIntoView({ block: "center" });
    field?.focus({ preventScroll: true });
  }

  return (
    <div
      ref={summaryRef}
      tabIndex={-1}
      role="alert"
      aria-labelledby="error-summary-title"
      className="rounded-2xl border-2 border-red-700 bg-white px-5 py-4 outline-none focus-visible:ring-4 focus-visible:ring-red-700/25"
    >
      <h2 id="error-summary-title" className="text-lg font-semibold">
        There is a problem
      </h2>
      <ul className="mt-2 flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.fieldId}>
            <a
              href={`#${item.fieldId}`}
              onClick={(event) => focusField(event, item.fieldId)}
              className="font-semibold text-red-700 underline underline-offset-4"
            >
              {item.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function getErrorList(errors: FormErrors, passengers: Passenger[]): ErrorItem[] {
  const items: ErrorItem[] = [];

  for (const passenger of passengers) {
    const message = errors.passengerNames[passenger.seat_number];

    if (message !== undefined) {
      items.push({ fieldId: `passenger-${passenger.seat_number}-name`, message });
    }
  }

  const contactFields: [ContactField, string][] = [
    ["contact_name", "contact-name"],
    ["contact_mobile", "contact-mobile"],
    ["contact_email", "contact-email"],
  ];

  for (const [field, fieldId] of contactFields) {
    const message = errors[field];

    if (message !== undefined) {
      items.push({ fieldId, message });
    }
  }

  return items;
}

function formatMobileNumber(digits: string): string {
  return [digits.slice(0, 4), digits.slice(4, 7), digits.slice(7)]
    .filter((part) => part !== "")
    .join(" ");
}

type PassengerFieldsProps = {
  number: number;
  fareCentavos: number;
  passenger: Passenger;
  error: string | undefined;
  onChange: (changes: Partial<Passenger>) => void;
};

function PassengerFields({
  number,
  fareCentavos,
  passenger,
  error,
  onChange,
}: PassengerFieldsProps) {
  const nameId = `passenger-${passenger.seat_number}-name`;
  const headingId = `passenger-${passenger.seat_number}-heading`;

  return (
    <section aria-labelledby={headingId} className={cardClassName}>
      <h2
        id={headingId}
        className="border-b border-slate-200 px-5 py-4 text-lg font-semibold sm:px-6"
      >
        Seat {passenger.seat_number}
        <span className="font-normal text-slate-600"> · Passenger {number}</span>
      </h2>
      <div className="flex flex-col gap-5 px-5 py-5 sm:px-6">
        <Field id={nameId} label="Full name" error={error}>
          <input
            id={nameId}
            autoComplete={number === 1 ? "name" : "off"}
            value={passenger.passenger_name}
            onChange={(event) => onChange({ passenger_name: event.target.value })}
            aria-invalid={error !== undefined}
            aria-describedby={describedBy(nameId, false, error)}
            className={inputClassName}
          />
        </Field>
        <fieldset>
          <legend className="font-semibold text-slate-900">Fare</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {PASSENGER_TYPES.map((type) => (
              <label
                key={type}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 transition-colors hover:bg-slate-50 has-checked:border-brand-700 has-checked:bg-brand-50"
              >
                <input
                  type="radio"
                  name={`passenger-${passenger.seat_number}-type`}
                  value={type}
                  checked={passenger.passenger_type === type}
                  onChange={() => onChange({ passenger_type: type })}
                  className="size-5 shrink-0 accent-brand-700"
                />
                <span className="flex-1">
                  {PASSENGER_TYPE_LABELS[type]}
                  {type !== "regular" && (
                    <span className="block text-sm text-slate-600">{DISCOUNT_PERCENT}% off</span>
                  )}
                </span>
                <span className="font-semibold tabular-nums">
                  {formatPeso(getTicketPrice(fareCentavos, type))}
                </span>
              </label>
            ))}
          </div>
          {passenger.passenger_type !== "regular" && (
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-amber-900">
              <IdCard size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                {DISCOUNT_ID_HINTS[passenger.passenger_type]} Without it, you pay the regular fare.
              </span>
            </p>
          )}
        </fieldset>
      </div>
    </section>
  );
}

const CONTACT_ERROR_MESSAGES: Record<ContactField, string> = {
  contact_name: "Enter the contact's full name",
  contact_mobile: "Enter an 11-digit mobile number, like 0917 123 4567",
  contact_email: "Enter an email address, like juan@example.com",
};

function mapBookingIssues(
  issues: { path: PropertyKey[]; message: string }[],
  passengers: Passenger[],
): FormErrors {
  const mapped: FormErrors = { passengerNames: {} };

  for (const issue of issues) {
    const [field, index, passengerField] = issue.path;

    if (
      field === "passengers" &&
      typeof index === "number" &&
      passengerField === "passenger_name"
    ) {
      const seatNumber = passengers[index]?.seat_number;

      if (seatNumber !== undefined) {
        mapped.passengerNames[seatNumber] = `Enter the full name for seat ${seatNumber}`;
      }
    } else if (
      field === "contact_name" ||
      field === "contact_mobile" ||
      field === "contact_email"
    ) {
      mapped[field] = CONTACT_ERROR_MESSAGES[field];
    }
  }

  return mapped;
}
