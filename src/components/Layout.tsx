import { Bus } from "lucide-react";
import { Link, Outlet, ScrollRestoration } from "react-router";

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="bg-white shadow-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-brand-700">
            <Bus size={24} aria-hidden="true" />
            Shuttle
          </Link>
          <Link to="/find-booking" className="text-sm font-semibold text-brand-700 hover:underline">
            Find my booking
          </Link>
        </div>
      </header>

      <p className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
        Demo site: no real trips, bookings or payments.
      </p>

      <main className="flex-1">
        <Outlet />
      </main>
      <ScrollRestoration />

      <footer className="border-t border-slate-200 bg-white">
        <p className="mx-auto max-w-2xl px-4 py-6 text-sm text-slate-600">
          A portfolio project of a bus reservation system for a made-up Philippine provincial bus
          liner.
        </p>
      </footer>
    </div>
  );
}
