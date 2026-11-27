import { useEffect, useState } from "react";
import { client } from "./api";

type HealthStatus = "checking" | "ok" | "database_down" | "unreachable";

export default function App() {
  const [status, setStatus] = useState<HealthStatus>("checking");

  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await client.api.health.$get();
        const body = await response.json();
        setStatus(body.db ? "ok" : "database_down");
      } catch {
        setStatus("unreachable");
      }
    }

    checkHealth();
  }, []);

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50">
      <p className="text-lg text-slate-700">{getStatusText(status)}</p>
    </main>
  );
}

function getStatusText(status: HealthStatus): string {
  if (status === "checking") {
    return "Checking the API…";
  }

  if (status === "ok") {
    return "API and database are reachable";
  }

  if (status === "database_down") {
    return "API is reachable, but the database is not";
  }

  return "API is unreachable";
}
