import { ShieldCheck, Ticket } from "lucide-react";
import { Link, Outlet, ScrollRestoration } from "react-router";
import { Logo } from "@/components/Logo";

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
          <Link to="/" aria-label="Highland Liner home" className="rounded-xl">
            <Logo />
          </Link>
          <Link
            to="/find-booking"
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold whitespace-nowrap text-brand-700 hover:bg-brand-50"
          >
            <Ticket size={18} className="hidden sm:block" aria-hidden="true" />
            Find my booking
          </Link>
        </div>
      </header>

      <p className="bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-900">
        Demo site: no real trips, bookings or payments.
      </p>

      <main className="flex-1">
        <Outlet />
      </main>
      <ScrollRestoration />

      <footer className="bg-brand-950 text-brand-100">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10 sm:flex-row sm:justify-between">
          <div className="flex max-w-sm flex-col gap-3">
            <Logo tone="light" />
            <p className="text-sm">
              Overnight and daytime buses between Cubao, Tarlac Exit and Baguio.
            </p>
            <p className="flex items-start gap-2 text-sm">
              <ShieldCheck size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              We never ask for payment by remittance or to a personal GCash or Maya number.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
            <Link to="/" className="hover:text-white hover:underline">
              Book a trip
            </Link>
            <Link to="/find-booking" className="hover:text-white hover:underline">
              Find my booking
            </Link>
          </nav>
        </div>
        <p className="border-t border-brand-900 px-4 py-4 text-center text-xs text-brand-300">
          A portfolio project. Highland Liner is a made-up bus liner.
        </p>
      </footer>
    </div>
  );
}
