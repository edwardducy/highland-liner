import { ArrowRight } from "lucide-react";
import { useState } from "react";
import type { RouteSummary } from "#shared/schemas";
import { getVisibleIndex, SwipeDots } from "@/components/home/SwipeDots";
import { getRoutePhoto } from "@/content/photos";
import { formatPeso } from "@/utils/prices";
import { skipReturnRoutes } from "@/utils/routes";
import { getPlaceName } from "@/utils/stops";

type RouteCardsProps = {
  routes: RouteSummary[];
  onSelect: (route: RouteSummary) => void;
};

export function RouteCards({ routes, onSelect }: RouteCardsProps) {
  const [visibleIndex, setVisibleIndex] = useState(0);
  const routesWithoutReturns = skipReturnRoutes(routes);
  const busClassNames = getBusClassNames(routes);

  return (
    <div className="-mx-4 md:mx-0">
      <ul
        onScroll={(event) =>
          setVisibleIndex(getVisibleIndex(event.currentTarget, routesWithoutReturns.length))
        }
        className="flex snap-x snap-mandatory scroll-pl-4 gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-4"
      >
        {routesWithoutReturns.map((route) => (
          <RouteCard
            key={route.id}
            route={route}
            busClassNames={busClassNames}
            onSelect={onSelect}
          />
        ))}
      </ul>
      <SwipeDots
        count={routesWithoutReturns.length}
        visibleIndex={visibleIndex}
        className="md:hidden"
      />
    </div>
  );
}

type RouteCardProps = {
  route: RouteSummary;
  busClassNames: string[];
  onSelect: (route: RouteSummary) => void;
};

function RouteCard({ route, busClassNames, onSelect }: RouteCardProps) {
  const photo = getRoutePhoto(route.from.slug, route.to.slug);

  return (
    <li className="group relative w-[78%] max-w-80 shrink-0 snap-start overflow-hidden rounded-3xl bg-white shadow-xs ring-1 ring-slate-900/5 transition-all hover:shadow-md active:scale-[0.99] has-focus-visible:ring-3 has-focus-visible:ring-brand-600/50 md:w-auto md:max-w-none">
      <div className="relative grid overflow-hidden">
        {photo !== undefined ? (
          <img
            src={photo.src}
            alt={photo.description}
            loading="lazy"
            className="col-start-1 row-start-1 aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="col-start-1 row-start-1 aspect-[4/3] w-full bg-brand-800" />
        )}
        <div className="relative col-start-1 row-start-1 flex items-end justify-between gap-3 self-end bg-linear-to-t from-brand-950/85 via-brand-950/50 to-transparent px-4 pt-14 pb-3.5 text-white">
          <div>
            <h3 className="font-display text-xl leading-tight font-bold">
              <button
                type="button"
                onClick={() => onSelect(route)}
                className="text-left outline-none after:absolute after:inset-0 after:content-['']"
              >
                {getPlaceName(route.from.name)} ⇄ {getPlaceName(route.to.name)}
              </button>
            </h3>
            <p className="mt-0.5 text-sm font-medium text-white/85">via {route.via}</p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white transition-transform group-hover:translate-x-0.5">
            <ArrowRight size={20} aria-hidden="true" />
          </span>
        </div>
      </div>

      <dl className="flex flex-col gap-1.5 px-4 py-3.5">
        {busClassNames.map((busClassName) => {
          const fare = route.fares.find((candidate) => candidate.bus_class_name === busClassName);

          if (fare === undefined) {
            return (
              <div key={busClassName} className="flex items-baseline justify-between gap-3">
                <dt className="text-sm text-slate-400">{busClassName}</dt>
                <dd className="text-lg text-slate-300">
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">Not on this route</span>
                </dd>
              </div>
            );
          }

          return (
            <div key={busClassName} className="flex items-baseline justify-between gap-3">
              <dt className="text-sm text-slate-700">{busClassName}</dt>
              <dd className="font-display text-lg font-bold text-slate-900 tabular-nums">
                {formatPeso(fare.price_centavos)}
              </dd>
            </div>
          );
        })}
      </dl>
    </li>
  );
}

function getBusClassNames(routes: RouteSummary[]): string[] {
  const lowestPriceByClass = new Map<string, number>();

  for (const route of routes) {
    for (const fare of route.fares) {
      const lowestPrice = lowestPriceByClass.get(fare.bus_class_name);

      if (lowestPrice === undefined || fare.price_centavos < lowestPrice) {
        lowestPriceByClass.set(fare.bus_class_name, fare.price_centavos);
      }
    }
  }

  return [...lowestPriceByClass.entries()]
    .sort(([, firstPrice], [, secondPrice]) => firstPrice - secondPrice)
    .map(([busClassName]) => busClassName);
}
