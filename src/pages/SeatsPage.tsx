import { type FormEvent, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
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
import { getPhilippineDate } from "#shared/time";
import type { BookingPageState } from "@/components/BookingLoader";
import {
  CheckoutPage,
  type CheckoutTrip,
  cardClassName,
  getSeatsLabel,
  getTripDetails,
} from "@/components/Checkout";
import { Field, inputClassName } from "@/components/Field";
import { PageMessage } from "@/components/PageMessage";
import { PageTitle } from "@/components/PageTitle";
import { SeatLegend, SeatMap } from "@/components/SeatMap";
import { Button } from "@/components/ui/button";
import { ApiError, useCreateBooking } from "@/queries/bookings";
import { useStops } from "@/queries/stops";
import { useTripDetails, useTripSeats } from "@/queries/trips";
import { DISCOUNT_ID_HINTS, PASSENGER_TYPE_LABELS } from "@/utils/passengers";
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
const DETAILS_STEP_PARAM = "details";

// Marks the history entry pushed when moving to Details, so going back to Seats can pop it.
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
  // The contact is usually the first passenger, so their name is used until it's changed.
  const [contactName, setContactName] = useState<string | null>(null);
  const [contactMobile, setContactMobile] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);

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

  // The step lives in the URL so the phone's back button returns to the seat map instead of
  // leaving the booking. Without chosen seats (say, after a reload) there are no details to fill.
  const step: Step =
    searchParams.get("step") === DETAILS_STEP_PARAM && passengers.length > 0 ? 2 : 1;
  const shownContactName = contactName ?? passengers[0]?.passenger_name ?? "";

  if (!trip.is_booking_open) {
    return (
      <PageMessage title="Booking is closed for this trip">
        <Link to={searchPath} className="font-semibold text-brand-700 underline">
          See other trips that day
        </Link>
      </PageMessage>
    );
  }

  function clearContactError(field: ContactField) {
    if (errors[field] !== undefined) {
      setErrors({ ...errors, [field]: undefined });
    }
  }

  function clearPassengerNameError(seatNumber: number) {
    if (errors.passengerNames[seatNumber] !== undefined) {
      setErrors({
        ...errors,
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
        // Replace, so going back can't resubmit a form whose seats are now held.
        navigate(`/bookings/${reference}/payment`, { state, replace: true });
      },
      onError: (error) => {
        // The seat map marks the seats someone else just took, so send the rider there.
        if (error instanceof ApiError && error.code === "seat_taken") {
          goBackToSeats();
        }
      },
    });
  }

  const selectedSeats = passengers.map((passenger) => passenger.seat_number);
  const lostSeats = selectedSeats.filter((seatNumber) => takenSeats.includes(seatNumber));
  const title = step === 1 ? "Choose your seats" : "Who's traveling?";
  const buttonLabel = booking.isPending ? "Holding your seats…" : "Continue";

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
      <PageTitle title={title} />
      <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col gap-6">
        {step === 1 ? (
          <section className={cardClassName}>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-slate-200 px-5 py-3">
              <p className="font-medium">
                {layout.seat_count - takenSeats.length} of {layout.seat_count} left
              </p>
              <SeatLegend />
            </div>
            {lostSeats.length > 0 && (
              <p
                role="alert"
                className="border-b border-slate-200 bg-red-50 px-5 py-3 text-sm text-red-800"
              >
                {getSeatsLabel(lostSeats)} {lostSeats.length === 1 ? "was" : "were"} just taken by
                someone else. Tap it to remove it, then choose another seat.
              </p>
            )}
            {passengers.length >= MAX_SEATS_PER_BOOKING && (
              <p className="border-b border-slate-200 px-5 py-3 text-sm text-slate-600">
                You can book up to {MAX_SEATS_PER_BOOKING} seats at a time.
              </p>
            )}
            <div className="px-5 py-6">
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
            <section className={cardClassName}>
              <h2 className="border-b border-slate-200 px-5 py-4 font-semibold sm:px-6">
                Passengers
              </h2>
              <ul>
                {passengers.map((passenger) => (
                  <PassengerFields
                    key={passenger.seat_number}
                    passenger={passenger}
                    error={errors.passengerNames[passenger.seat_number]}
                    onChange={(changes) => {
                      updatePassenger(passenger.seat_number, changes);
                      clearPassengerNameError(passenger.seat_number);
                    }}
                  />
                ))}
              </ul>
            </section>

            <section className={cardClassName}>
              <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
                <h2 className="font-semibold">Contact</h2>
                <p className="text-sm text-slate-600">
                  Who we call or email if the trip is delayed or cancelled.
                </p>
              </div>
              <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
                <div className="sm:col-span-2">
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
                      aria-describedby={
                        errors.contact_name !== undefined ? "contact-name-error" : undefined
                      }
                      className={inputClassName}
                    />
                  </Field>
                </div>
                <Field id="contact-mobile" label="Mobile number" error={errors.contact_mobile}>
                  <input
                    id="contact-mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="09171234567"
                    value={contactMobile}
                    onChange={(event) => {
                      setContactMobile(event.target.value);
                      clearContactError("contact_mobile");
                    }}
                    aria-invalid={errors.contact_mobile !== undefined}
                    aria-describedby={
                      errors.contact_mobile !== undefined ? "contact-mobile-error" : undefined
                    }
                    className={inputClassName}
                  />
                </Field>
                <Field id="contact-email" label="Email" error={errors.contact_email}>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    value={contactEmail}
                    onChange={(event) => {
                      setContactEmail(event.target.value);
                      clearContactError("contact_email");
                    }}
                    aria-invalid={errors.contact_email !== undefined}
                    aria-describedby={
                      errors.contact_email !== undefined ? "contact-email-error" : undefined
                    }
                    className={inputClassName}
                  />
                </Field>
              </div>
            </section>

            {booking.isError && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
                {booking.error.message}
              </p>
            )}
          </>
        )}
      </form>
    </CheckoutPage>
  );
}

type PassengerFieldsProps = {
  passenger: Passenger;
  error: string | undefined;
  onChange: (changes: Partial<Passenger>) => void;
};

function PassengerFields({ passenger, error, onChange }: PassengerFieldsProps) {
  const nameId = `passenger-${passenger.seat_number}-name`;

  return (
    <li className="border-t border-slate-200 px-5 py-5 first:border-t-0 sm:px-6">
      <h3 className="font-semibold">Seat {passenger.seat_number}</h3>
      <div className="mt-3">
        <Field id={nameId} label="Full name" error={error}>
          <input
            id={nameId}
            value={passenger.passenger_name}
            onChange={(event) => onChange({ passenger_name: event.target.value })}
            aria-invalid={error !== undefined}
            aria-describedby={error !== undefined ? `${nameId}-error` : undefined}
            className={inputClassName}
          />
        </Field>
      </div>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold text-slate-800">Fare</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PASSENGER_TYPES.map((type) => (
            <label
              key={type}
              className="flex h-10 cursor-pointer items-center justify-center rounded-lg bg-white px-3 text-sm font-medium whitespace-nowrap text-slate-800 ring-1 ring-slate-300 ring-inset has-checked:bg-brand-700 has-checked:text-white has-checked:ring-brand-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600"
            >
              <input
                type="radio"
                name={`passenger-${passenger.seat_number}-type`}
                value={type}
                checked={passenger.passenger_type === type}
                onChange={() => onChange({ passenger_type: type })}
                className="sr-only"
              />
              {PASSENGER_TYPE_LABELS[type]}
            </label>
          ))}
        </div>
        {passenger.passenger_type !== "regular" && (
          <p className="mt-2 text-sm text-slate-600">
            {DISCOUNT_ID_HINTS[passenger.passenger_type]} Without it, you pay the regular fare.
          </p>
        )}
      </fieldset>
    </li>
  );
}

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

      if (seatNumber !== undefined && mapped.passengerNames[seatNumber] === undefined) {
        mapped.passengerNames[seatNumber] = issue.message;
      }
    } else if (
      (field === "contact_name" || field === "contact_mobile" || field === "contact_email") &&
      mapped[field] === undefined
    ) {
      mapped[field] = issue.message;
    }
  }

  return mapped;
}
