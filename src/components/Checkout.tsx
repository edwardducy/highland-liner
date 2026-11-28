import type { ReactNode } from "react";
import { Link } from "react-router";
import { getTicketPrice } from "#shared/prices";
import type { PassengerType } from "#shared/schemas";
import { PASSENGER_TYPE_LABELS } from "@/utils/passengers";
import { formatPeso } from "@/utils/prices";

export const cardClassName = "rounded-2xl bg-white ring-1 ring-slate-900/5";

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

type BookingStepsProps = {
  current: number;
  onSelectStep?: (step: number) => void;
};

export function BookingSteps({ current, onSelectStep }: BookingStepsProps) {
  return (
    <ol className="flex gap-2 text-sm">
      {STEP_NAMES.map((name, index) => {
        const step = index + 1;
        let className = "border-slate-300 text-slate-500";

        if (step === current) {
          className = "border-brand-700 font-semibold text-slate-900";
        } else if (step < current) {
          className = "border-brand-200 text-slate-600";
        }

        const canSelect = step < current && onSelectStep !== undefined;

        return (
          <li
            key={name}
            aria-current={step === current ? "step" : undefined}
            className={`flex-1 border-t-[3px] pt-2 ${className}`}
          >
            {canSelect ? (
              <button
                type="button"
                onClick={() => onSelectStep(step)}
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

type CheckoutPageProps = {
  step: number;
  title: string;
  subtitle?: ReactNode;
  trip: CheckoutTrip;
  summary: ReactNode;
  actionBar: ReactNode;
  onSelectStep?: (step: number) => void;
  children: ReactNode;
};

export function CheckoutPage({
  step,
  title,
  subtitle,
  trip,
  summary,
  actionBar,
  onSelectStep,
  children,
}: CheckoutPageProps) {
  return (
    <div>
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-8 lg:pb-16">
        <BookingSteps current={step} onSelectStep={onSelectStep} />
        <h1 className="mt-7 font-display text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle}
        <div className="mt-4 grid items-start gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8">
          <div className="flex min-w-0 flex-col gap-6">
            <section
              className={`flex items-center justify-between gap-4 px-5 py-4 sm:px-6 lg:hidden ${cardClassName}`}
            >
              <TripText trip={trip} />
              <ChangeLink trip={trip} />
            </section>
            {children}
          </div>
          {summary}
        </div>
      </div>
      {actionBar}
    </div>
  );
}

function TripText({ trip }: { trip: CheckoutTrip }) {
  return (
    <div>
      <h2 className="font-semibold">{trip.title}</h2>
      <p className="text-sm text-slate-600">{trip.details}</p>
    </div>
  );
}

function ChangeLink({ trip }: { trip: CheckoutTrip }) {
  if (trip.changePath === undefined) {
    return null;
  }

  return (
    <Link
      to={trip.changePath}
      className="shrink-0 text-sm font-semibold text-brand-700 underline underline-offset-4"
    >
      Change
    </Link>
  );
}

type CheckoutSummaryProps = {
  trip: CheckoutTrip;
  fareCentavos: number;
  passengers: FarePassenger[];
  action: ReactNode;
};

export function CheckoutSummary({ trip, fareCentavos, passengers, action }: CheckoutSummaryProps) {
  return (
    <aside className={`hidden lg:sticky lg:top-6 lg:block ${cardClassName}`}>
      <div className="flex items-start justify-between gap-4 px-6 py-5">
        <TripText trip={trip} />
        <ChangeLink trip={trip} />
      </div>
      <div className="border-t border-slate-200 px-6 py-5">
        {passengers.length === 0 ? (
          <p className="text-slate-600">No seats chosen</p>
        ) : (
          <>
            <p className="font-semibold">
              {getSeatsLabel(passengers.map((passenger) => passenger.seat_number))}
            </p>
            <FareLines fareCentavos={fareCentavos} passengers={passengers} />
          </>
        )}
      </div>
      <div className="border-t border-slate-200 px-6 py-5">
        {passengers.length > 0 && (
          <p className="mb-5 flex items-baseline justify-between font-semibold">
            <span>Total</span>
            <span className="text-xl tabular-nums">
              {formatPeso(getTotal(fareCentavos, passengers))}
            </span>
          </p>
        )}
        {action}
      </div>
    </aside>
  );
}

function FareLines({ fareCentavos, passengers }: Omit<CheckoutSummaryProps, "trip" | "action">) {
  const seatWord = passengers.length === 1 ? "seat" : "seats";
  const discounted = passengers.filter((passenger) => passenger.passenger_type !== "regular");

  return (
    <ul className="mt-3 flex flex-col gap-2 text-slate-600">
      <li className="flex justify-between gap-4">
        <span>
          {passengers.length} {seatWord} × {formatPeso(fareCentavos)}
        </span>
        <span className="tabular-nums">{formatPeso(fareCentavos * passengers.length)}</span>
      </li>
      {discounted.map((passenger) => (
        <li key={passenger.seat_number} className="flex justify-between gap-4">
          <span>
            {PASSENGER_TYPE_LABELS[passenger.passenger_type]} discount, seat {passenger.seat_number}
          </span>
          <span className="tabular-nums">
            −{formatPeso(fareCentavos - getTicketPrice(fareCentavos, passenger.passenger_type))}
          </span>
        </li>
      ))}
    </ul>
  );
}

type ActionBarProps = {
  label: string;
  total?: string;
  action: ReactNode;
};

export function ActionBar({ label, total, action }: ActionBarProps) {
  return (
    <div className="sticky bottom-0 border-t border-slate-200 bg-white lg:hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-slate-600">{label}</p>
          {total !== undefined && <p className="text-lg font-semibold tabular-nums">{total}</p>}
        </div>
        <div className="shrink-0">{action}</div>
      </div>
    </div>
  );
}

export function getSeatsLabel(seatNumbers: number[]): string {
  const seatWord = seatNumbers.length === 1 ? "Seat" : "Seats";
  return `${seatWord} ${seatNumbers.join(", ")}`;
}

export function getTotal(fareCentavos: number, passengers: FarePassenger[]): number {
  let totalCentavos = 0;

  for (const passenger of passengers) {
    totalCentavos += getTicketPrice(fareCentavos, passenger.passenger_type);
  }

  return totalCentavos;
}

export const primaryButtonClassName =
  "flex h-12 items-center justify-center rounded-xl bg-brand-700 px-7 font-semibold text-white transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";
