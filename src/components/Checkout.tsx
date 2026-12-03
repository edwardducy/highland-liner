import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { DISCOUNT_PERCENT, getTicketPrice } from "#shared/prices";
import type { PassengerType } from "#shared/schemas";
import { Button } from "@/components/ui/button";
import { PASSENGER_TYPE_LABELS } from "@/utils/passengers";
import { formatPeso } from "@/utils/prices";
import { formatShortDate, formatTime } from "@/utils/time";

export const cardClassName = "rounded-2xl border border-slate-200 bg-white shadow-xs";

const STEP_NAMES = ["Seats", "Details", "Payment"];

export type CheckoutTrip = {
  title: string;
  details: string;
  changePath?: string;
};

export type FarePassenger = {
  seat_number: number;
  passenger_type: PassengerType;
  passenger_name?: string;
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
  showSummaryFirst?: boolean;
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
  showSummaryFirst = false,
  onGoBack,
  children,
}: CheckoutPageProps) {
  const hasSeats = passengers.length > 0;
  const total = formatPeso(getTotalCentavos(fareCentavos, passengers));

  return (
    <div>
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-8 lg:pb-16">
        <BookingSteps current={step} onGoBack={onGoBack} />

        {!showSummaryFirst && (
          <div className="mt-6 flex items-start justify-between gap-4 lg:hidden">
            <p className="text-slate-700">
              <span className="font-semibold text-slate-900">{trip.title}</span>
              <br />
              {trip.details}
            </p>
            <ChangeLink trip={trip} />
          </div>
        )}

        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight lg:mt-8">{title}</h1>
        {subtitle}

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8">
          <div className="flex min-w-0 flex-col gap-6">
            {showSummaryFirst && (
              <div className="lg:hidden">
                <OrderSummary
                  trip={trip}
                  fareCentavos={fareCentavos}
                  passengers={passengers}
                  total={total}
                />
              </div>
            )}
            {children}
          </div>

          <aside className="hidden lg:sticky lg:top-6 lg:block">
            <OrderSummary
              trip={trip}
              fareCentavos={fareCentavos}
              passengers={passengers}
              total={total}
            >
              <Button
                type="submit"
                size="lg"
                form={formId}
                disabled={isButtonDisabled}
                className="w-full bg-brand-700 hover:bg-brand-800"
              >
                {buttonLabel}
              </Button>
            </OrderSummary>
          </aside>
        </div>
      </div>

      <div
        data-checkout-bar
        className="sticky bottom-0 z-10 border-t border-slate-200 bg-white lg:hidden"
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm text-slate-600">{barLabel}</p>
            {hasSeats && <p className="text-lg font-bold tabular-nums">{total}</p>}
          </div>
          <Button
            type="submit"
            size="lg"
            form={formId}
            disabled={isButtonDisabled}
            className="shrink-0 bg-brand-700 hover:bg-brand-800"
          >
            {buttonLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

type OrderSummaryProps = {
  trip: CheckoutTrip;
  fareCentavos: number;
  passengers: FarePassenger[];
  total: string;
  children?: ReactNode;
};

function OrderSummary({ trip, fareCentavos, passengers, total, children }: OrderSummaryProps) {
  return (
    <section aria-label="Your booking" className={cardClassName}>
      <div className="flex items-start justify-between gap-4 px-5 py-4">
        <div>
          <h2 className="font-semibold">{trip.title}</h2>
          <p className="text-sm text-slate-600">{trip.details}</p>
        </div>
        <ChangeLink trip={trip} />
      </div>
      <div className="border-t border-slate-200 px-5 py-4">
        {passengers.length > 0 ? (
          <SeatLines fareCentavos={fareCentavos} passengers={passengers} />
        ) : (
          <p className="text-slate-600">No seats chosen yet.</p>
        )}
      </div>
      {(passengers.length > 0 || children !== undefined) && (
        <div className="border-t border-slate-200 px-5 py-4">
          {passengers.length > 0 && (
            <p className="flex items-baseline justify-between font-semibold">
              <span>Total</span>
              <span className="font-display text-2xl font-bold tabular-nums">{total}</span>
            </p>
          )}
          {children !== undefined && <div className="mt-4">{children}</div>}
        </div>
      )}
    </section>
  );
}

type BookingStepsProps = {
  current: number;
  onGoBack?: () => void;
};

function BookingSteps({ current, onGoBack }: BookingStepsProps) {
  return (
    <nav aria-label="Booking steps">
      <ol className="flex items-center gap-2 text-sm">
        {STEP_NAMES.map((name, index) => {
          const step = index + 1;
          const isDone = step < current;
          const isCurrent = step === current;
          const canGoBack = step === current - 1 && onGoBack !== undefined;

          let circleClassName = "bg-white text-slate-600 ring-1 ring-slate-300 ring-inset";

          if (isCurrent) {
            circleClassName = "bg-brand-700 text-white";
          } else if (isDone) {
            circleClassName = "bg-brand-100 text-brand-800";
          }

          const content = (
            <>
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${circleClassName}`}
              >
                {isDone ? <Check size={15} strokeWidth={3} aria-hidden="true" /> : step}
              </span>
              <span className={isCurrent ? "font-semibold text-slate-900" : "text-slate-700"}>
                {name}
                {isDone && <span className="sr-only"> (done)</span>}
              </span>
            </>
          );

          return (
            <li
              key={name}
              aria-current={isCurrent ? "step" : undefined}
              className="flex flex-1 items-center gap-2 last:flex-none"
            >
              {canGoBack ? (
                <button
                  type="button"
                  onClick={onGoBack}
                  className="-my-2.5 flex min-h-12 items-center gap-2 rounded-lg pr-1 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                >
                  {content}
                </button>
              ) : (
                <span className="flex items-center gap-2">{content}</span>
              )}
              {step < STEP_NAMES.length && (
                <span
                  aria-hidden="true"
                  className={`h-0.5 min-w-3 flex-1 rounded-full ${isDone ? "bg-brand-300" : "bg-slate-200"}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function ChangeLink({ trip }: { trip: CheckoutTrip }) {
  if (trip.changePath === undefined) {
    return null;
  }

  return (
    <Link
      to={trip.changePath}
      className="-my-3 flex min-h-12 shrink-0 items-center font-semibold text-brand-700 underline underline-offset-4"
    >
      Change
    </Link>
  );
}

type SeatLinesProps = {
  fareCentavos: number;
  passengers: FarePassenger[];
};

export function SeatLines({ fareCentavos, passengers }: SeatLinesProps) {
  return (
    <ul className="flex flex-col gap-3">
      {passengers.map((passenger) => {
        const name = passenger.passenger_name?.trim() ?? "";
        const isDiscounted = passenger.passenger_type !== "regular";

        return (
          <li key={passenger.seat_number} className="flex justify-between gap-4">
            <span className="min-w-0">
              <span className="block font-semibold">
                Seat {passenger.seat_number}
                {name !== "" && <span className="font-normal text-slate-700"> · {name}</span>}
              </span>
              <span className="block text-sm text-slate-600">
                {PASSENGER_TYPE_LABELS[passenger.passenger_type]} fare
                {isDiscounted && ` · ${DISCOUNT_PERCENT}% off`}
              </span>
            </span>
            <span className="font-semibold whitespace-nowrap tabular-nums">
              {formatPeso(getTicketPrice(fareCentavos, passenger.passenger_type))}
            </span>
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
