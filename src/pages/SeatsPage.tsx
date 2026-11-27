import { type FormEvent, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { getTicketPrice } from "#shared/prices";
import {
  CreateBookingRequestSchema,
  type PassengerType,
  type SeatLayout,
  TripIdParamsSchema,
  type TripSearchResult,
  TripStopsQuerySchema,
} from "#shared/schemas";
import type { BookingPageState } from "@/components/BookingLoader";
import { Field, inputClassName } from "@/components/Field";
import { PageMessage } from "@/components/PageMessage";
import { PageTitle } from "@/components/PageTitle";
import { SeatMap } from "@/components/SeatMap";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCreateBooking } from "@/queries/bookings";
import { useStops } from "@/queries/stops";
import { useTripDetails, useTripSeats } from "@/queries/trips";
import { PASSENGER_TYPE_LABELS } from "@/utils/passengers";
import { formatPeso } from "@/utils/prices";
import { getStopName } from "@/utils/stops";
import { formatShortDate, formatTime } from "@/utils/time";

type Passenger = {
  seat_number: number;
  passenger_name: string;
  passenger_type: PassengerType;
};

type FieldErrors = Record<string, string>;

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
    <>
      <PageTitle title="Choose your seats" />
      <SeatSelection
        tripId={tripParams.data.tripId}
        from={stopsQuery.data.from}
        to={stopsQuery.data.to}
      />
    </>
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
    return <p className="py-12 text-center text-slate-600">Loading the bus…</p>;
  }

  if (trip.isError || seats.isError) {
    const message = trip.error?.message ?? seats.error?.message;

    return (
      <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-8">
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

  const [passengers, setPassengers] = useState<Passenger[]>([]);
  const [contactName, setContactName] = useState("");
  const [contactMobile, setContactMobile] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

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

    const newPassenger: Passenger = {
      seat_number: seatNumber,
      passenger_name: "",
      passenger_type: "regular",
    };
    clearError("passengers");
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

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
  const seatsTakenSinceSelected = passengers.filter((passenger) =>
    takenSeats.includes(passenger.seat_number),
  );

  let totalCentavos = 0;

  for (const passenger of passengers) {
    totalCentavos += getTicketPrice(trip.price_centavos, passenger.passenger_type);
  }

  return (
    <div>
      <section className="bg-gradient-to-br from-brand-700 to-brand-900 py-6 text-white">
        <div className="mx-auto max-w-2xl px-4">
          <h1 className="text-xl font-bold">
            {getStopName(stops.data, from)} to {getStopName(stops.data, to)}
          </h1>
          <p className="text-brand-100">
            {formatShortDate(trip.scheduled_departure_at)},{" "}
            {formatTime(trip.scheduled_departure_at)} · {trip.bus_class_name} ·{" "}
            {formatPeso(trip.price_centavos)} per seat
          </p>
        </div>
      </section>

      {!trip.is_booking_open ? (
        <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-8">
          <p className="font-semibold">Booking is closed for this trip.</p>
          <Link to="/" className="font-semibold text-brand-700 underline">
            Search another trip
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-4"
        >
          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">Choose your seats</h2>
              <SeatMap
                layout={layout}
                takenSeats={takenSeats}
                selectedSeats={selectedSeats}
                onToggleSeat={toggleSeat}
              />
              {errors.passengers !== undefined && (
                <p className="text-sm text-red-600">{errors.passengers}</p>
              )}
              {seatsTakenSinceSelected.length > 0 && (
                <p className="text-sm text-red-600">
                  Seat{" "}
                  {seatsTakenSinceSelected.map((passenger) => passenger.seat_number).join(", ")} was
                  just taken by someone else. Tap it to remove it, then choose another seat.
                </p>
              )}
            </CardContent>
          </Card>

          {passengers.map((passenger) => (
            <Card key={passenger.seat_number}>
              <CardContent className="flex flex-col gap-3">
                <h2 className="font-bold">
                  Seat {passenger.seat_number}
                  <span className="float-right text-brand-700">
                    {formatPeso(getTicketPrice(trip.price_centavos, passenger.passenger_type))}
                  </span>
                </h2>
                <Field
                  id={`passenger-${passenger.seat_number}-name`}
                  label="Passenger name"
                  error={errors[`seats.${passenger.seat_number}.passenger_name`]}
                >
                  <input
                    id={`passenger-${passenger.seat_number}-name`}
                    value={passenger.passenger_name}
                    onChange={(event) => {
                      updatePassenger(passenger.seat_number, {
                        passenger_name: event.target.value,
                      });
                      clearError(`seats.${passenger.seat_number}.passenger_name`);
                    }}
                    aria-invalid={
                      errors[`seats.${passenger.seat_number}.passenger_name`] !== undefined
                    }
                    className={inputClassName}
                  />
                </Field>
                <Field id={`passenger-${passenger.seat_number}-type`} label="Fare type">
                  <select
                    id={`passenger-${passenger.seat_number}-type`}
                    value={passenger.passenger_type}
                    onChange={(event) =>
                      updatePassenger(passenger.seat_number, {
                        passenger_type: event.target.value as PassengerType,
                      })
                    }
                    className={inputClassName}
                  >
                    {Object.entries(PASSENGER_TYPE_LABELS).map(([type, label]) => (
                      <option key={type} value={type}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Field>
                {passenger.passenger_type !== "regular" && (
                  <p className="text-sm text-slate-600">
                    20% off. Show a valid {PASSENGER_TYPE_LABELS[passenger.passenger_type]} ID when
                    boarding, or pay the regular fare.
                  </p>
                )}
              </CardContent>
            </Card>
          ))}

          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">Contact details</h2>
              <p className="text-sm text-slate-600">
                We send the booking to this person. It can be someone who isn't traveling.
              </p>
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
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <p className="flex justify-between text-lg font-bold">
                <span>
                  Total ({passengers.length} {passengers.length === 1 ? "seat" : "seats"})
                </span>
                <span className="text-brand-700">{formatPeso(totalCentavos)}</span>
              </p>
              <p className="text-sm text-slate-600">
                You'll have 15 minutes to pay after this step. Your seats are held until then.
              </p>
              <p className="text-sm text-slate-600">
                No booking fees. Tickets can't be refunded, unless we cancel the trip: then you get
                your money back in full.
              </p>
              {booking.isError && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                  {booking.error.message}
                </p>
              )}
              <Button type="submit" disabled={booking.isPending}>
                {booking.isPending ? "Holding your seats…" : "Continue to payment"}
              </Button>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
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
