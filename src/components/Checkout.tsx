import type { ReactNode } from "react";
import { Link } from "react-router";
import { getTicketPrice } from "#shared/prices";
import type { PassengerType } from "#shared/schemas";
import { PASSENGER_TYPE_LABELS } from "@/utils/passengers";
import { formatPeso } from "@/utils/prices";
import { formatShortDate, formatTime } from "@/utils/time";

export const cardClassName = "rounded-2xl bg-white ring-1 ring-slate-900/5";

const buttonClassName =
  "flex h-12 items-center justify-center rounded-xl bg-brand-700 px-7 font-semibold text-white transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

const STEP_NAMES = ["Seats", "Details", "Payment"];

export type CheckoutTrip = {
  title: string;
  details: string;
  changePath?: string;
};

export type FarePassenger = {
  seat_number: number;
  passenger_type: PassengerType;
};

type CheckoutPageProps = {
  step: number;
  title: string;
  subtitle?: ReactNode;
  trip: CheckoutTrip;
  fareCentavos: number;
  passengers: FarePassenger[];
  formId: string;
  buttonLabel: string;
  isButtonDisabled: boolean;
  barLabel: string;
  onGoBack?: () => void;
  children: ReactNode;
};

export function CheckoutPage({
  step,
  title,
  subtitle,
  trip,
  fareCentavos,
  passengers,
  formId,
  buttonLabel,
  isButtonDisabled,
  barLabel,
  onGoBack,
  children,
}: CheckoutPageProps) {
  const hasSeats = passengers.length > 0;
  const total = formatPeso(getTotalCentavos(fareCentavos, passengers));

  return (
    <div>
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-8 lg:pb-16">
        <BookingSteps current={step} onGoBack={onGoBack} />
        <h1 className="mt-7 font-display text-2xl font-bold tracking-tight">{title}</h1>
        <div className="mt-1 flex items-start justify-between gap-4 text-slate-600 lg:hidden">
          <p>
            {trip.title} · {trip.details}
          </p>
          <ChangeLink trip={trip} />
        </div>
        {subtitle}
        <div className="mt-4 grid items-start gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8">
          <div className="min-w-0">{children}</div>

          <aside className={`hidden lg:sticky lg:top-6 lg:block ${cardClassName}`}>
            <div className="flex items-start justify-between gap-4 px-6 py-5">
              <div>
                <h2 className="font-semibold">{trip.title}</h2>
                <p className="text-sm text-slate-600">{trip.details}</p>
              </div>
              <ChangeLink trip={trip} />
            </div>
            <div className="border-t border-slate-200 px-6 py-5">
              {hasSeats ? (
                <>
                  <p className="mb-3 font-semibold">
                    {getSeatsLabel(passengers.map((passenger) => passenger.seat_number))}
                  </p>
                  <FareLines fareCentavos={fareCentavos} passengers={passengers} />
                </>
              ) : (
                <p className="text-slate-600">No seats chosen</p>
              )}
            </div>
            <div className="border-t border-slate-200 px-6 py-5">
              {hasSeats && (
                <p className="mb-5 flex items-baseline justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-xl tabular-nums">{total}</span>
                </p>
              )}
              <button
                type="submit"
                form={formId}
                disabled={isButtonDisabled}
                className={`w-full ${buttonClassName}`}
              >
                {buttonLabel}
              </button>
            </div>
          </aside>
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-slate-200 bg-white lg:hidden">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm text-slate-600">{barLabel}</p>
            {hasSeats && <p className="text-lg font-semibold tabular-nums">{total}</p>}
          </div>
          <button
            type="submit"
            form={formId}
            disabled={isButtonDisabled}
            className={`shrink-0 ${buttonClassName}`}
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

type BookingStepsProps = {
  current: number;
  onGoBack?: () => void;
};

function BookingSteps({ current, onGoBack }: BookingStepsProps) {
  return (
    <ol className="flex gap-2 text-sm">
      {STEP_NAMES.map((name, index) => {
        const step = index + 1;
        const isPreviousStep = step === current - 1;
        let className = "border-slate-300 text-slate-500";

        if (step === current) {
          className = "border-brand-700 font-semibold text-slate-900";
        } else if (step < current) {
          className = "border-brand-200 text-slate-600";
        }

        return (
          <li
            key={name}
            aria-current={step === current ? "step" : undefined}
            className={`flex-1 border-t-[3px] pt-2 ${className}`}
          >
            {isPreviousStep && onGoBack !== undefined ? (
              <button
                type="button"
                onClick={onGoBack}
                className="font-semibold text-brand-700 hover:underline"
              >
                {name}
              </button>
            ) : (
              name
            )}
          </li>
        );
      })}
    </ol>
  );
}

function ChangeLink({ trip }: { trip: CheckoutTrip }) {
  if (trip.changePath === undefined) {
    return null;
  }

  return (
    <Link
      to={trip.changePath}
      className="shrink-0 text-sm leading-6 font-semibold text-brand-700 underline underline-offset-4"
    >
      Change
    </Link>
  );
}

type FareLinesProps = {
  fareCentavos: number;
  passengers: FarePassenger[];
};

export function FareLines({ fareCentavos, passengers }: FareLinesProps) {
  const seatWord = passengers.length === 1 ? "seat" : "seats";
  const discountedPassengers = passengers.filter(
    (passenger) => passenger.passenger_type !== "regular",
  );

  return (
    <ul className="flex flex-col gap-2 text-slate-600">
      <li className="flex justify-between gap-4">
        <span>
          {passengers.length} {seatWord} × {formatPeso(fareCentavos)}
        </span>
        <span className="tabular-nums">{formatPeso(fareCentavos * passengers.length)}</span>
      </li>
      {discountedPassengers.map((passenger) => {
        const discountCentavos =
          fareCentavos - getTicketPrice(fareCentavos, passenger.passenger_type);

        return (
          <li key={passenger.seat_number} className="flex justify-between gap-4">
            <span>
              {PASSENGER_TYPE_LABELS[passenger.passenger_type]} discount, seat{" "}
              {passenger.seat_number}
            </span>
            <span className="tabular-nums">−{formatPeso(discountCentavos)}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function getTripDetails(departureTime: string, busClassName: string): string {
  return `${formatShortDate(departureTime)} · ${formatTime(departureTime)} · ${busClassName}`;
}

export function getSeatsLabel(seatNumbers: number[]): string {
  const seatWord = seatNumbers.length === 1 ? "Seat" : "Seats";
  return `${seatWord} ${seatNumbers.join(", ")}`;
}

function getTotalCentavos(fareCentavos: number, passengers: FarePassenger[]): number {
  let totalCentavos = 0;

  for (const passenger of passengers) {
    totalCentavos += getTicketPrice(fareCentavos, passenger.passenger_type);
  }

  return totalCentavos;
}
