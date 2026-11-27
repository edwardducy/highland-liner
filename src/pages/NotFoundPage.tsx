import { Link } from "react-router";
import { PageTitle } from "../components/PageTitle";

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-8">
      <PageTitle title="Page not found" />
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-slate-700">This page doesn't exist, or it isn't built yet.</p>
      <Link to="/" className="font-semibold text-brand-700 underline">
        Go to the home page
      </Link>
    </div>
  );
}
