// The one place the site reports what its visitor did (owner-accounts.md
// "Events"): a page view, the start and the end of a tool run, a download.
// The events carry no words the visitor wrote. Each one goes to
// window.__shipsiteEvents, to the site's own Worker at /api/_site/events, and
// (production only, when the page loads them) to the analytics platforms.
// The site measures in "aggregate" mode, so nothing is kept in the browser and
// no visit id is sent.

export type EventProps = Record<string, string | number | boolean>;

type StoredEvent = { name: string; path: string; at: string };

declare global {
  interface Window {
    __shipsiteEvents?: StoredEvent[];
    gtag?: (...args: unknown[]) => void;
    plausible?: (name: string, options?: { props?: EventProps }) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

function currentPath(): string {
  if (typeof window === "undefined") return "/";
  return window.location.pathname || "/";
}

function isProduction(): boolean {
  if (typeof document === "undefined") return false;
  const meta = document.querySelector('meta[name="shipsite-build-env"]');
  if (meta) return meta.getAttribute("content") === "production";
  return process.env.NEXT_PUBLIC_BUILD_ENV === "production";
}

function sendToWorker(name: string, path: string, props: EventProps): void {
  const body = JSON.stringify({ name, path, props });
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/_site/events", blob)) return;
    }
    void fetch("/api/_site/events", {
      method: "POST",
      body,
      keepalive: true,
      headers: { "content-type": "application/json" },
    }).then((response) => {
      // Read and drop the body: a keepalive request whose response is never
      // read keeps the page from ever going network-idle.
      response.body?.cancel();
    });
  } catch {
    // Measuring never breaks the page.
  }
}

export function trackEvent(name: string, props: EventProps = {}): void {
  if (typeof window === "undefined") return;
  const path = currentPath();
  const at = new Date().toISOString();
  try {
    (window.__shipsiteEvents = window.__shipsiteEvents ?? []).push({ name, path, at });
  } catch {
    // ignore
  }
  if (isProduction()) {
    try {
      window.gtag?.("event", name, props);
      window.plausible?.(name, { props });
      window.clarity?.("event", name);
      window.clarity?.("set", "funnel_step", name);
    } catch {
      // an analytics platform that is not loaded is fine
    }
  }
  sendToWorker(name, path, props);
}

let viewReported = false;

// page_view, once per page view; the first one of a tab opens the visit
// (props.entrance) and carries where it came from when it came from elsewhere.
export function trackPageView(): void {
  if (typeof window === "undefined" || viewReported) return;
  viewReported = true;
  const props: EventProps = {};
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const reloaded = navigation?.type === "reload";
  let referrerHost = "";
  try {
    referrerHost = document.referrer ? new URL(document.referrer).hostname : "";
  } catch {
    referrerHost = "";
  }
  const external = referrerHost && referrerHost !== window.location.hostname;
  if (!reloaded && (!referrerHost || external)) {
    props.entrance = true;
    if (external) props.referrer = referrerHost;
    const utm = new URLSearchParams(window.location.search).get("utm_source");
    if (utm) props.utm_source = utm;
  }
  trackEvent("page_view", props);
}
