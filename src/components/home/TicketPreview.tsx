import { Bus, Check } from "lucide-react";
import { BOOKING_REFERENCE_PREFIX } from "#shared/references";
import { getPhilippineDate, PAYMENT_WINDOW_MINUTES } from "#shared/time";
import { LogoMark } from "@/components/Logo";
import { QrCode } from "@/components/QrCode";
import { addDaysToDate, formatMonthAndDay } from "@/utils/time";

const SAMPLE_REFERENCE = `${BOOKING_REFERENCE_PREFIX}7K2MX`;

const STEPS = [
  { title: "Pick your exact seat", detail: "on the bus layout." },
  { title: `Pay within ${PAYMENT_WINDOW_MINUTES} minutes`, detail: "with GCash, Maya or a card." },
  { title: "Show the QR code when you board.", detail: "No printing, no counter." },
];

export function TicketPreview() {
  return (
    <div className="relative isolate grid overflow-hidden rounded-[2rem] bg-brand-900 text-white lg:grid-cols-2">
      <div className="absolute -top-40 -right-20 -z-10 size-[34rem] rounded-full bg-brand-600/30 blur-3xl" />
      <ContourLines />

      <div className="relative p-6 sm:p-10 lg:self-center">
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Your ticket is on your phone
        </h2>
        <ol className="mt-7 flex flex-col gap-5">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span className="w-6 shrink-0 font-display text-3xl leading-none font-extrabold text-brand-200/70">
                {index + 1}
              </span>
              <p>
                <span className="font-semibold">{step.title}</span>{" "}
                <span className="text-brand-100/80">{step.detail}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>

      <div className="relative px-6 pt-2 pb-8 lg:-mb-16 lg:pt-10 lg:pb-0">
        <WalletPhone />
      </div>
    </div>
  );
}

function WalletPhone() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-60 sm:w-64">
      <div className="rounded-[2.6rem] bg-slate-950 p-1.5 shadow-2xl shadow-black/40 ring-1 ring-white/15">
        <div className="relative aspect-[9/19] overflow-hidden rounded-[2.25rem] bg-slate-950">
          <div className="absolute top-2 left-1/2 h-5.5 w-20 -translate-x-1/2 rounded-full bg-black" />
          <StatusBar />
          <p className="mt-4 px-4 text-xs font-semibold text-white/60">Wallet</p>
          <BoardingPass />
        </div>
      </div>

      <div className="absolute bottom-28 -left-24 hidden items-center gap-2 rounded-2xl bg-white px-3 py-2 text-xs text-slate-900 shadow-xl sm:flex">
        <span className="flex size-7 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <Check size={16} strokeWidth={3} />
        </span>
        <span>
          <span className="block font-semibold">Paid with GCash</span>
          <span className="text-slate-500">₱800 · {SAMPLE_REFERENCE}</span>
        </span>
      </div>
    </div>
  );
}

function BoardingPass() {
  const tomorrow = addDaysToDate(getPhilippineDate(Date.now()), 1);

  return (
    <div className="mx-2.5 mt-3 overflow-hidden rounded-2xl bg-brand-700 text-white">
      <div className="flex items-center justify-between px-4 pt-3.5">
        <span className="flex items-center gap-2 text-xs font-bold whitespace-nowrap">
          <LogoMark tileColor="fill-white" markColor="stroke-brand-700" className="size-6" />
          Highland Liner
        </span>
        <PassField label="Date" value={formatMonthAndDay(tomorrow)} align="right" />
      </div>

      <div className="flex items-end justify-between gap-2 px-4 pt-3">
        <PassPlace label="From" name="Cubao" />
        <Bus size={20} className="mb-0.5 shrink-0 text-brand-200" />
        <PassPlace label="To" name="Baguio" align="right" />
      </div>

      <div className="flex justify-between gap-2 px-4 pt-3.5">
        <PassField label="Departs" value="10:00 PM" />
        <PassField label="Seat" value="12" />
        <PassField label="Class" value="Deluxe" align="right" />
      </div>
      <div className="flex justify-between gap-2 px-4 pt-2.5 pb-4">
        <PassField label="Passenger" value="Ana Santos" />
        <PassField label="Be there by" value="9:30 PM" align="right" />
      </div>

      <div className="flex flex-col items-center bg-white px-4 pt-4 pb-3 text-slate-900">
        <QrCode value={SAMPLE_REFERENCE} className="size-28" />
        <p className="mt-1.5 text-[11px] font-semibold tracking-[0.25em] text-slate-600">
          {SAMPLE_REFERENCE}
        </p>
      </div>
    </div>
  );
}

type PassFieldProps = {
  label: string;
  value: string;
  align?: "left" | "right";
};

function PassField({ label, value, align = "left" }: PassFieldProps) {
  return (
    <div className={align === "right" ? "text-right" : ""}>
      <p className="text-[9px] font-semibold tracking-wider text-brand-200 uppercase">{label}</p>
      <p className="text-sm font-semibold whitespace-nowrap">{value}</p>
    </div>
  );
}

type PassPlaceProps = {
  label: string;
  name: string;
  align?: "left" | "right";
};

function PassPlace({ label, name, align = "left" }: PassPlaceProps) {
  return (
    <div className={align === "right" ? "text-right" : ""}>
      <p className="text-[9px] font-semibold tracking-wider text-brand-200 uppercase">{label}</p>
      <p className="font-display text-xl leading-none font-extrabold">{name}</p>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="flex items-center justify-between px-6 pt-3 text-[11px] font-semibold text-white">
      <span>9:41</span>
      <span className="flex items-center gap-1">
        <svg viewBox="0 0 18 12" className="h-2.5" aria-hidden="true">
          <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
          <rect x="5" y="5" width="3" height="7" rx="1" fill="currentColor" />
          <rect x="10" y="2" width="3" height="10" rx="1" fill="currentColor" />
          <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 26 12" className="h-2.5" aria-hidden="true">
          <rect x="0.5" y="0.5" width="22" height="11" rx="3" fill="none" stroke="currentColor" />
          <rect x="2" y="2" width="16" height="8" rx="1.5" fill="currentColor" />
          <rect x="24" y="4" width="2" height="4" rx="1" fill="currentColor" />
        </svg>
      </span>
    </div>
  );
}

function ContourLines() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 400"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full text-white/[0.06]"
    >
      <path d="M-20 240 C 100 160, 200 200, 320 120 S 540 30, 820 80" />
      <path d="M-20 270 C 110 190, 210 230, 330 150 S 550 60, 820 110" />
      <path d="M-20 300 C 120 220, 220 260, 340 180 S 560 90, 820 140" />
      <path d="M-20 330 C 120 250, 230 290, 350 210 S 570 120, 820 170" />
      <path d="M-20 360 C 130 280, 240 320, 360 240 S 580 150, 820 200" />
      <path d="M-20 390 C 140 310, 250 350, 370 270 S 590 180, 820 230" />
    </svg>
  );
}
