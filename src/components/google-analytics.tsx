import { useEffect } from "react";
import { useLocation } from "wouter";
import { trackGoogleAnalyticsEvent } from "@/lib/analytics";

const measurementId = "G-WQ4H0D2T1G";

let initialized = false;

function initializeGoogleAnalytics() {
  if (initialized || typeof window === "undefined") return;

  try {
    window.dataLayer = window.dataLayer || [];
    window.gtag = (...args) => window.dataLayer!.push(args);
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });

    if (!document.getElementById("google-analytics-script")) {
      const script = document.createElement("script");
      script.id = "google-analytics-script";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      document.head.appendChild(script);
    }

    initialized = true;
  } catch {
    // Analytics must never interfere with app behavior.
  }
}

function trackPageView() {
  const pagePath = window.location.pathname.replace(
    /\/apps\/[^/]+(?=\/|$)/,
    "/apps/:id",
  );

  trackGoogleAnalyticsEvent("page_view", {
    page_path: pagePath,
    page_location: `${window.location.origin}${pagePath}`,
    page_title: document.title,
  });
}

export function GoogleAnalytics() {
  const [location] = useLocation();

  useEffect(() => {
    if (import.meta.env.DEV) return;

    initializeGoogleAnalytics();
    trackPageView();
  }, [location]);

  return null;
}
