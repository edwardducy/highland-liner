import { PageTitle } from "@/components/PageTitle";
import { Button } from "@/components/ui/button";

export function ErrorPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-start gap-3 bg-cream px-4 py-12 text-slate-900">
      <PageTitle title="Something went wrong" />
      <h1 className="font-display text-2xl font-bold tracking-tight">Something went wrong</h1>
      <p className="text-slate-700">The page couldn't load. Check your connection and try again.</p>
      <Button
        size="lg"
        onClick={() => window.location.reload()}
        className="mt-2 bg-brand-700 hover:bg-brand-800"
      >
        Try again
      </Button>
      <a
        href="/"
        className="inline-flex min-h-12 items-center font-semibold text-brand-700 underline"
      >
        Go to the home page
      </a>
    </div>
  );
}
