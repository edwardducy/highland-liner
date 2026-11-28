import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { getPhilippineDate } from "#shared/time";
import { Logo } from "@/components/Logo";
import { PHOTO_CREDITS } from "@/content/photos";
import { QUESTIONS } from "@/content/questions";
import { useRoutes } from "@/queries/routes";
import { skipReturnRoutes } from "@/utils/routes";
import { getPlaceName } from "@/utils/stops";
import { getSearchPath } from "@/utils/trips";

export function Footer() {
  const routes = useRoutes();
  const today = getPhilippineDate(Date.now());
  const outboundRoutes = skipReturnRoutes(routes.data ?? []);

  return (
    <footer className="bg-brand-950 text-brand-100">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 pt-12 pb-10 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <Logo tone="light" />
          <p className="mt-3 max-w-xs text-sm text-brand-100/80">
            Daily buses from Manila to Baguio, Banaue and Sagada.
          </p>
        </div>

        <FooterColumn
          title="Book"
          className="col-span-2 sm:col-span-1"
          listClassName="flex-row gap-x-6 sm:flex-col sm:gap-1"
        >
          <FooterLink to="/">Search trips</FooterLink>
          <FooterLink to="/find-booking">Find my booking</FooterLink>
        </FooterColumn>

        <FooterColumn title="Routes">
          {outboundRoutes.map((route) => (
            <FooterLink
              key={route.id}
              to={getSearchPath({ from: route.from.slug, to: route.to.slug, date: today })}
            >
              {getPlaceName(route.from.name)} ⇄ {getPlaceName(route.to.name)}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Help">
          {QUESTIONS.map((item) => (
            <FooterLink key={item.id} to={`/#${item.id}`}>
              {item.topic}
            </FooterLink>
          ))}
        </FooterColumn>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-brand-200/80 sm:flex-row sm:justify-between sm:gap-8">
          <p className="flex items-center gap-3">
            <ShieldCheck size={22} className="shrink-0 text-brand-200" aria-hidden="true" />
            We never ask for payment by remittance or to a personal GCash or Maya number.
          </p>
          <p>
            Photos on Unsplash by{" "}
            {PHOTO_CREDITS.map((photo, index) => (
              <span key={photo.photographer}>
                {index > 0 && ", "}
                <a
                  href={photo.photographerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-white"
                >
                  {photo.photographer}
                </a>
              </span>
            ))}
            .
          </p>
        </div>
      </div>
    </footer>
  );
}

type FooterColumnProps = {
  title: string;
  className?: string;
  listClassName?: string;
  children: ReactNode;
};

function FooterColumn({
  title,
  className = "",
  listClassName = "flex-col gap-1",
  children,
}: FooterColumnProps) {
  return (
    <nav aria-label={title} className={className}>
      <p className="text-sm font-semibold text-white">{title}</p>
      <ul className={`mt-2.5 flex text-sm ${listClassName}`}>{children}</ul>
    </nav>
  );
}

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <li>
      <Link to={to} className="inline-block py-1 text-brand-100 hover:text-white hover:underline">
        {children}
      </Link>
    </li>
  );
}
