// The site's own event log. The page posts a page view once per visit on the
// first screen; the tool posts when a note starts, when its result lands and
// when the card is downloaded. Each post goes to the site's Worker
// (POST /api/_site/events), which writes it into shipsite_events. Nothing here
// holds the visitor's sentence: only the event name, the path and small props.

export type SiteEvent = "page_view" | "task_start" | "task_complete" | "export";

const SESSION_KEY = "same-rain-session";

function sessionId(): string {
  try {
    const found = window.localStorage.getItem(SESSION_KEY);
    if (found) return found;
    const made =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(SESSION_KEY, made);
    return made;
  } catch {
    return "";
  }
}

/**
 * Send one event to the site's Worker. Resolves with what the Worker said, so
 * a caller can tell a stored event from a failed one; it never throws, so a
 * failed report never breaks the tool the visitor is using.
 */
export async function trackEvent(
  event: SiteEvent,
  props: Record<string, unknown> = {},
): Promise<{ ok: boolean; status: number }> {
  const body = JSON.stringify({
    event,
    path: typeof window !== "undefined" ? window.location.pathname : "/",
    session_id: sessionId(),
    props,
  });
  try {
    const res = await fetch("/api/_site/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, status: 0 };
  }
}

/** The first-screen page view: once per visit, marked as the entrance. */
export function trackEntranceOnce(): void {
  try {
    const key = `same-rain-entrance:${window.location.pathname}`;
    if (window.sessionStorage.getItem(key) === "1") return;
    window.sessionStorage.setItem(key, "1");
  } catch {
    // private mode: let the Worker's own rows decide, and still report once
  }
  void trackEvent("page_view", { entrance: true });
}
