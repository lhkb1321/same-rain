"use client";

// Reports the page view once, the way owner-accounts.md asks: nothing is drawn.

import { useEffect } from "react";
import { trackPageView } from "@/lib/events";

export function PageViewTracker() {
  useEffect(() => {
    trackPageView();
  }, []);
  return null;
}

export default PageViewTracker;
