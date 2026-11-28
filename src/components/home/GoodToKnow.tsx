import { Plus } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "react-router";
import { QUESTIONS } from "@/content/questions";

export function GoodToKnow() {
  const location = useLocation();

  useEffect(() => {
    const id = location.hash.slice(1);

    if (id === "") {
      return;
    }

    const element = document.getElementById(id);

    if (element instanceof HTMLDetailsElement) {
      element.open = true;
    }
  }, [location.hash]);

  return (
    <div className="flex flex-col gap-2">
      {QUESTIONS.map((item) => (
        <details
          key={item.id}
          id={item.id}
          className="group scroll-mt-6 rounded-2xl bg-white ring-1 ring-slate-900/5"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold [&::-webkit-details-marker]:hidden">
            {item.question}
            <Plus
              size={20}
              className="shrink-0 text-brand-700 transition-transform group-open:rotate-45"
              aria-hidden="true"
            />
          </summary>
          <p className="-mt-2 px-5 pb-5 text-slate-600">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
