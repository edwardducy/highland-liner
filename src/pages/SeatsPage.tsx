import { type FormEvent, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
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
  ActionBar,
  CheckoutPage,
  CheckoutSummary,
  type CheckoutTrip,
  cardClassName,
  getSeatsLabel,
  getTotal,
  primaryButtonClassName,
} from "@/components/Checkout";
import { Field, inputClassName } from "@/components/Field";
import { PageMessage } from "@/components/PageMessage";
import { PageTitle } from "@/components/PageTitle";
import { SeatLegend, SeatMap } from "@/components/SeatMap";
import { getSearchPath } from "@/components/TripSearchFields";
import { Button } from "@/components/ui/button";
import { useCreateBooking } from "@/queries/bookings";
import { useStops } from "@/queries/stops";
import { useTripDetails, useTripSeats } from "@/queries/trips";
import { PASSENGER_TYPE_LABELS } from "@/utils/passengers";
import { formatPeso } from "@/utils/prices";
import { getPlaceName, getStopName } from "@/utils/stops";
import { formatShortDate, formatTime } from "@/utils/time";
import { getDepartureTime } from "@/utils/trips";

type Passenger = {
  seat_number: number;
  passenger_name: string;
  passenger_type: PassengerType;
};

type FieldErrors = Record<string, string>;

type Step = 1 | 2;

const FORM_ID = "booking-form";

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
  const stops = useStops();
  const booking = useCreateBooking(trip.id);

  const [step, setStep] = useState<Step>(1);
  const [passengers, setPassengers] = useState<Passenger[]>([]);
  const [contactName, setContactName] = useState("");
  const [contactMobile, setContactMobile] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  const searchPath = getSearchPath({
    from,
    to,
    date: getPhilippineDate(Date.parse(trip.scheduled_departure_at)),
  });
  const departureTime = getDepartureTime(trip);
  const checkoutTrip: CheckoutTrip = {
    title: `${getPlaceName(getStopName(stops.data, from))} to ${getPlaceName(getStopName(stops.data, to))}`,
    details: `${formatShortDate(departureTime)} · ${formatTime(departureTime)} · ${trip.bus_class_name}`,
    changePath: searchPath,
  };

  if (!trip.is_booking_open) {
    return (
      <PageMessage title="Booking is closed for this trip">
        <Link to={searchPath} className="font-semibold text-brand-700 underline">
          See other trips that day
        </Link>
      </PageMessage>
    );
  }

  function clearError(path: string) {
    if (errors[path] === undefined) {
      return;
    }

    const remainingErrors = { ...errors };
    delete remainingErrors[path];
    setErrors(remainingErrors);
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

  function goToStep(nextStep: Step) {
    setStep(nextStep);
    window.scrollTo({ top: 0 });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (step === 1) {
      goToStep(2);
      return;
    }

    const request = {
      trip_id: trip.id,
      from,
      to,
      contact_name: contactName,
      contact_mobile: contactMobile,
      contact_email: contactEmail,
      passengers,
    };

    const result = CreateBookingRequestSchema.safeParse(request);

    if (!result.success) {
      const newErrors: FieldErrors = {};

      for (const issue of result.error.issues) {
        const key = getErrorKey(issue.path, passengers);

        if (newErrors[key] === undefined) {
          newErrors[key] = issue.message;
        }
      }

      setErrors(newErrors);
      return;
    }

    setErrors({});
    booking.mutate(result.data, {
      onSuccess: (reference) => {
        const state: BookingPageState = { contactEmail: result.data.contact_email };
        navigate(`/bookings/${reference}/payment`, { state });
      },
    });
  }

  const selectedSeats = passengers.map((passenger) => passenger.seat_number);
  const lostSeats = selectedSeats.filter((seatNumber) => takenSeats.includes(seatNumber));
  const hasSeats = passengers.length > 0;
  const canContinue = hasSeats && lostSeats.length === 0 && !booking.isPending;
  const total = hasSeats ? formatPeso(getTotal(trip.price_centavos, passengers)) : undefined;

  let buttonLabel = "Continue";

  if (booking.isPending) {
    buttonLabel = "Holding your seats…";
  }

  const summaryButton = (
    <button
      type="submit"
      form={FORM_ID}
      disabled={!canContinue}
      className={`w-full ${primaryButtonClassName}`}
    >
      {buttonLabel}
    </button>
  );

  const barButton = (
    <button type="submit" form={FORM_ID} disabled={!canContinue} className={primaryButtonClassName}>
      {buttonLabel}
    </button>
  );

  let barLabel = "No seats chosen";

  if (hasSeats && step === 1) {
    barLabel = getSeatsLabel(selectedSeats);
  }

  if (hasSeats && step === 2) {
    barLabel = `${passengers.length} ${passengers.length === 1 ? "seat" : "seats"}`;
  }

  const title = step === 1 ? "Choose your seats" : "Who's traveling?";

  return (
    <CheckoutPage
      step={step}
      title={title}
      trip={checkoutTrip}
      onSelectStep={() => goToStep(1)}
      summary={
        <CheckoutSummary
          trip={checkoutTrip}
          fareCentavos={trip.price_centavos}
          passengers={passengers}
          action={summaryButton}
        />
      }
      actionBar={<ActionBar label={barLabel} total={total} action={barButton} />}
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
                    error={errors[`seats.${passenger.seat_number}.passenger_name`]}
                    onChange={(changes) => {
                      updatePassenger(passenger.seat_number, changes);
                      clearError(`seats.${passenger.seat_number}.passenger_name`);
                    }}
                  />
                ))}
              </ul>
            </section>

            <section className={cardClassName}>
              <h2 className="border-b border-slate-200 px-5 py-4 font-semibold sm:px-6">Contact</h2>
              <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
                <div className="sm:col-span-2">
                  <Field id="contact-name" label="Full name" error={errors.contact_name}>
                    <input
                      id="contact-name"
                      autoComplete="name"
                      value={contactName}
                      onChange={(event) => {
                        setContactName(event.target.value);
                        clearError("contact_name");
                      }}
                      aria-invalid={errors.contact_name !== undefined}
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
                      clearError("contact_mobile");
                    }}
                    aria-invalid={errors.contact_mobile !== undefined}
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
                      clearError("contact_email");
                    }}
                    aria-invalid={errors.contact_email !== undefined}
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
      </fieldset>
    </li>
  );
}

function getErrorKey(path: PropertyKey[], passengers: Passenger[]): string {
  const [field, index, passengerField] = path;

  if (field === "passengers" && typeof index === "number" && passengerField !== undefined) {
    const passenger = passengers[index];
    return `seats.${passenger?.seat_number}.${String(passengerField)}`;
  }

  return path.join(".");
}
