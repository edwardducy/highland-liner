import { createBrowserRouter } from "react-router";
import { Layout } from "@/components/Layout";
import { ErrorPage } from "@/pages/ErrorPage";
import { HomePage } from "@/pages/HomePage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    ErrorBoundary: ErrorPage,
    children: [
      { index: true, Component: HomePage },
      {
        path: "trips",
        lazy: { Component: async () => (await import("@/pages/TripResultsPage")).TripResultsPage },
      },
      {
        path: "trips/:tripId/seats",
        lazy: { Component: async () => (await import("@/pages/SeatsPage")).SeatsPage },
      },
      {
        path: "bookings/:reference/payment",
        lazy: { Component: async () => (await import("@/pages/PaymentPage")).PaymentPage },
      },
      {
        path: "bookings/:reference",
        lazy: { Component: async () => (await import("@/pages/TicketPage")).TicketPage },
      },
      {
        path: "find-booking",
        lazy: { Component: async () => (await import("@/pages/FindBookingPage")).FindBookingPage },
      },
      {
        path: "*",
        lazy: { Component: async () => (await import("@/pages/NotFoundPage")).NotFoundPage },
      },
    ],
  },
]);
