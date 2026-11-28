import { type ReactNode, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import type { RouteSummary, TripSearchQuery } from "#shared/schemas";
import { getPhilippineDate } from "#shared/time";
import { BusClasses } from "@/components/home/BusClasses";
import { GoodToKnow } from "@/components/home/GoodToKnow";
import { RouteCards } from "@/components/home/RouteCards";
import { SearchTicket } from "@/components/home/SearchTicket";
import { TicketPreview } from "@/components/home/TicketPreview";
import { PageTitle } from "@/components/PageTitle";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HERO_PHOTO } from "@/content/photos";
import { useRoutes } from "@/queries/routes";
import { useStops } from "@/queries/stops";

const DEFAULT_FROM = "cubao";
const DEFAULT_TO = "baguio";

export function HomePage() {
  const [searchParams] = useSearchParams();
  const stops = useStops();
  const routes = useRoutes();
  const today = getPhilippineDate(Date.now());
  const [search, setSearch] = useState<TripSearchQuery>(() =>
    getInitialSearch(searchParams, today),
  );
  const [isSearchHighlighted, setIsSearchHighlighted] = useState(false);

  useEffect(() => {
    if (!isSearchHighlighted) {
      return;
    }

    const timer = setTimeout(() => setIsSearchHighlighted(false), 1100);
    return () => clearTimeout(timer);
  }, [isSearchHighlighted]);

  function chooseRoute(route: RouteSummary) {
    setSearch({ ...search, from: route.from.slug, to: route.to.slug });
    setIsSearchHighlighted(true);
    document.getElementById("search")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <div>
      <PageTitle title="Bus tickets to Baguio, Banaue and Sagada" />

      <section className="relative isolate">
        <div className="absolute inset-x-0 top-0 -z-10 h-104 overflow-hidden sm:h-124 lg:h-140">
          <img
            src={HERO_PHOTO.small}
            srcSet={`${HERO_PHOTO.small} 800w, ${HERO_PHOTO.large} 1600w`}
            sizes="100vw"
            alt={HERO_PHOTO.description}
            fetchPriority="high"
            className="h-full w-full object-cover object-[50%_70%]"
          />
          <div className="absolute inset-0 bg-linear-to-b from-brand-950/75 via-brand-950/40 to-brand-950/25" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-cream via-cream/70 to-transparent" />
        </div>

        <div className="mx-auto max-w-6xl px-4 pt-24 pb-6 text-white sm:pt-32 lg:pt-40 lg:pb-9">
          <h1 className="max-w-[13ch] font-display text-[2.6rem] leading-none font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Your seat to the highlands
          </h1>
          <p className="mt-3 max-w-md font-medium text-white/95 sm:text-lg">
            Daily buses from Manila to Baguio, Banaue and Sagada.
          </p>
        </div>

        <div className="mx-auto max-w-6xl px-4">
          {stops.isPending && <Skeleton className="h-72 rounded-3xl bg-white lg:h-44" />}

          {stops.isError && (
            <div className="flex flex-col items-start gap-3 rounded-3xl bg-white p-6 shadow-xl shadow-brand-950/10 ring-1 ring-slate-900/5">
              <p className="text-slate-700">Couldn't load the stops. Check your connection.</p>
              <Button variant="outline" onClick={() => stops.refetch()}>
                Try again
              </Button>
            </div>
          )}

          {stops.isSuccess && (
            <SearchTicket
              stops={stops.data}
              routes={routes.data ?? []}
              today={today}
              search={search}
              isHighlighted={isSearchHighlighted}
              onSearchChange={setSearch}
            />
          )}
        </div>
      </section>

      <div className="mx-auto flex max-w-6xl flex-col gap-16 px-4 pt-14 pb-16">
        {routes.isSuccess && routes.data.length > 0 && (
          <HomeSection title="Where we go" description="One-way fares per seat.">
            <RouteCards routes={routes.data} onSelect={chooseRoute} />
          </HomeSection>
        )}

        <HomeSection
          id="buses"
          title="Choose your bus"
          description="Pick the space and comfort you want."
        >
          <BusClasses />
        </HomeSection>

        <TicketPreview />

        <HomeSection id="good-to-know" title="Good to know">
          <GoodToKnow />
        </HomeSection>
      </div>
    </div>
  );
}

function getInitialSearch(searchParams: URLSearchParams, today: string): TripSearchQuery {
  const requestedDate = searchParams.get("date");

  return {
    from: searchParams.get("from") ?? DEFAULT_FROM,
    to: searchParams.get("to") ?? DEFAULT_TO,
    date: requestedDate !== null && requestedDate >= today ? requestedDate : today,
  };
}

type HomeSectionProps = {
  id?: string;
  title: string;
  description?: string;
  children: ReactNode;
};

function HomeSection({ id, title, description, children }: HomeSectionProps) {
  return (
    <section id={id} className="flex scroll-mt-6 flex-col gap-5">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">
          {title}
        </h2>
        {description !== undefined && <p className="mt-1 text-slate-600">{description}</p>}
      </div>
      {children}
    </section>
  );
}
