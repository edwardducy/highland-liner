import { Check } from "lucide-react";
import { useState } from "react";
import { getVisibleIndex, SwipeDots } from "@/components/home/SwipeDots";
import { BUS_CLASS_FEATURES, BUS_CLASSES, type BusClass } from "@/content/busClasses";

export function BusClasses() {
  return (
    <>
      <BusClassCards />
      <BusClassTable />
    </>
  );
}

function BusClassCards() {
  const [visibleIndex, setVisibleIndex] = useState(0);

  return (
    <div className="-mx-4 md:hidden">
      <ul
        onScroll={(event) =>
          setVisibleIndex(getVisibleIndex(event.currentTarget, BUS_CLASSES.length))
        }
        className="flex snap-x snap-mandatory scroll-pl-4 gap-3 overflow-x-auto px-4 [scrollbar-width:none]"
      >
        {BUS_CLASSES.map((busClass) => (
          <li
            key={busClass.name}
            className="relative w-[78%] max-w-80 shrink-0 snap-start rounded-3xl bg-white p-5 ring-1 ring-slate-900/5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xl font-bold">{busClass.name}</h3>
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-800">
                {busClass.seatLayout}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-500">{busClass.seatsPerRow} seats per row</p>
            <ul className="mt-4 flex flex-col gap-3 text-sm">
              {BUS_CLASS_FEATURES.map((feature) => {
                const isIncluded = hasFeature(busClass, feature);

                return (
                  <li
                    key={feature}
                    className={`flex items-center gap-3 ${isIncluded ? "text-slate-900" : "text-slate-400"}`}
                  >
                    <FeatureMark isIncluded={isIncluded} />
                    {feature}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
      <SwipeDots count={BUS_CLASSES.length} visibleIndex={visibleIndex} />
    </div>
  );
}

function BusClassTable() {
  return (
    <div className="hidden overflow-hidden rounded-3xl bg-white ring-1 ring-slate-900/5 md:block">
      <table className="w-full">
        <thead>
          <tr>
            <td />
            {BUS_CLASSES.map((busClass) => (
              <th key={busClass.name} scope="col" className="px-3 pt-5 pb-4 font-normal">
                <span className="inline-flex items-center gap-2">
                  <span className="font-display text-lg font-bold">{busClass.name}</span>
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-800">
                    {busClass.seatLayout}
                  </span>
                </span>
                <span className="mt-0.5 block text-sm text-slate-500">
                  {busClass.seatsPerRow} seats per row
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {BUS_CLASS_FEATURES.map((feature) => (
            <tr key={feature} className="border-t border-slate-200">
              <th scope="row" className="py-3 pr-3 pl-6 text-left font-medium text-slate-700">
                {feature}
              </th>
              {BUS_CLASSES.map((busClass) => (
                <td key={busClass.name} className="px-3 py-3">
                  <span className="flex justify-center">
                    <FeatureMark isIncluded={hasFeature(busClass, feature)} />
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FeatureMark({ isIncluded }: { isIncluded: boolean }) {
  if (isIncluded) {
    return (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
        <Check size={14} strokeWidth={3} aria-hidden="true" />
        <span className="sr-only">Yes</span>
      </span>
    );
  }

  return (
    <span className="flex size-6 shrink-0 items-center justify-center">
      <span aria-hidden="true" className="block h-0.5 w-3.5 rounded bg-slate-300" />
      <span className="sr-only">No</span>
    </span>
  );
}

function hasFeature(busClass: BusClass, feature: string): boolean {
  return busClass.includedFeatures.some((includedFeature) => includedFeature === feature);
}
