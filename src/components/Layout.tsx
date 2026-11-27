import { Ticket } from "lucide-react";
import { Link, Outlet, ScrollRestoration, useLocation } from "react-router";
import { Footer } from "@/components/Footer";
import { Logo } from "@/components/Logo";

export function Layout() {
  const location = useLocation();
  const isOverPhoto = location.pathname === "/";

  const headerClassName = isOverPhoto
    ? "absolute inset-x-0 top-0 z-10 text-white"
    : "border-b border-slate-900/10 bg-white text-brand-800";
  const bookingLinkClassName = isOverPhoto
    ? "bg-white/15 backdrop-blur-sm hover:bg-white/25"
    : "bg-brand-50 hover:bg-brand-100";

  return (
    <div className="flex min-h-screen flex-col bg-cream text-slate-900">
      <div className="relative flex flex-1 flex-col">
        <header className={headerClassName}>
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
            <Link to="/" aria-label="Highland Liner home" className="rounded-xl">
              <Logo tone={isOverPhoto ? "light" : "dark"} />
            </Link>
            <Link
              to="/find-booking"
              className={`flex h-11 items-center gap-2 rounded-full px-3 text-sm sm:px-4 font-semibold whitespace-nowrap ${bookingLinkClassName}`}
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

      <Footer />
    </div>
  );
}
