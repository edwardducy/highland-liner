import { PageTitle } from "@/components/PageTitle";
import { Button } from "@/components/ui/button";

export function ErrorPage() {
  return (
    <div className="flex min-h-screen flex-col items-start gap-3 bg-slate-50 px-4 py-8 text-slate-900">
      <PageTitle title="Something went wrong" />
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-slate-700">The page couldn't load. Check your connection and try again.</p>
      <Button onClick={() => window.location.reload()}>Try again</Button>
      <a href="/" className="font-semibold text-brand-700 underline">
        Go to the home page
      </a>
    </div>
  );
}
