const SESSION_ID_KEY = "connectvibe:session-id";
const SESSION_FLAG = "connectvibe:visit-logged";

function getOrCreateSessionId(): string {
  let id = sessionStorage.getItem(SESSION_ID_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(SESSION_ID_KEY, id);
  }
  return id;
}

/**
 * Records one visit for today, at most once per browser session (tab),
 * so refreshes and page navigations don't inflate the count. Deduping is
 * enforced server-side too, so this is safe to call more than once.
 */
export function trackVisit() {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem(SESSION_FLAG)) return;
    sessionStorage.setItem(SESSION_FLAG, "1");
    const sessionId = getOrCreateSessionId();
    fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // storage unavailable - ignore
  }
}

export interface VisitDay {
  label: string;
  date: string;
  count: number;
}

export interface VisitStats {
  visitsByDay: VisitDay[];
  totalVisits: number;
}

// Admin-only: reads real, cross-device visit counts from the database.
export async function fetchVisitStats(): Promise<VisitStats> {
  try {
    const res = await fetch("/api/visits", { credentials: "include" });
    if (!res.ok) throw new Error("Failed to load visit stats");
    const data = await res.json();
    if (!data.ok) throw new Error(data.error ?? "Failed to load visit stats");
    return { visitsByDay: data.visitsByDay, totalVisits: data.totalVisits };
  } catch {
    return { visitsByDay: [], totalVisits: 0 };
  }
}
