import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { SeatsPage } from "./pages/SeatsPage";
import { TripResultsPage } from "./pages/TripResultsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      { path: "trips", Component: TripResultsPage },
      { path: "trips/:tripId/seats", Component: SeatsPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
