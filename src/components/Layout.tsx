import { ShieldCheck, Ticket } from "lucide-react";
import { Link, Outlet, ScrollRestoration, useLocation } from "react-router";
import { Footer } from "@/components/Footer";
import { Logo } from "@/components/Logo";

export function Layout() {
  const location = useLocation();
  const isOverPhoto = location.pathname === "/";
  // Checkout keeps riders on task: no footer full of links between them and paying.
  const isCheckout =
    /^\/trips\/[^/]+\/seats$/.test(location.pathname) ||
    /^\/bookings\/[^/]+\/payment$/.test(location.pathname);

  const headerClassName = isOverPhoto
    ? "absolute inset-x-0 top-0 z-10 text-white"
    : "bg-brand-900 text-white";
  const bookingLinkClassName = isOverPhoto
    ? "bg-white/15 backdrop-blur-sm hover:bg-white/25"
    : "bg-white/15 hover:bg-white/25";

  return (
    <div className="flex min-h-screen flex-col bg-cream text-slate-900">
      <div className="relative flex flex-1 flex-col">
        <header className={headerClassName}>
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
            <Link to="/" aria-label="Highland Liner home" className="rounded-xl">
              <Logo tone="light" />
            </Link>
            <Link
              to="/find-booking"
              className={`flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap transition-colors sm:px-4 ${bookingLinkClassName}`}
            >
              <Ticket size={18} className="hidden sm:block" aria-hidden="true" />
              Find my booking
            </Link>
          </div>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
      <ScrollRestoration />

      {isCheckout ? <CheckoutFooter /> : <Footer />}
    </div>
  );
}

function CheckoutFooter() {
  return (
    <footer className="border-t border-slate-200 bg-cream">
      <p className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-5 text-xs text-slate-600">
        <ShieldCheck size={18} className="shrink-0 text-brand-700" aria-hidden="true" />
        We never ask for payment by remittance or to a personal GCash or Maya number.
      </p>
    </footer>
  );
}
