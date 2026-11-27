export function ErrorPage() {
  return (
    <div className="flex min-h-screen flex-col items-start gap-3 bg-slate-50 px-4 py-8 text-slate-900">
      <title>Something went wrong · Shuttle</title>
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-slate-700">The page couldn't load. Check your connection and try again.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white hover:bg-brand-700"
      >
        Try again
      </button>
      <a href="/" className="font-semibold text-brand-700 underline">
        Go to the home page
      </a>
    </div>
  );
}
