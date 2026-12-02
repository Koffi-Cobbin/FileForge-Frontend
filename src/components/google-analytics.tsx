import { useEffect } from "react";
import { useLocation } from "wouter";

const measurementId = "G-WQ4H0D2T1G";

declare global {
  interface Window {
    dataLayer: unknown[][];
    gtag: (...args: unknown[]) => void;
  }
}

let initialized = false;

function initializeGoogleAnalytics() {
  if (initialized) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = (...args) => window.dataLayer.push(args);
  window.gtag("js", new Date());
  window.gtag("config", measurementId, { send_page_view: false });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script);

  initialized = true;
}

function trackPageView() {
  const pagePath = window.location.pathname.replace(
    /\/apps\/[^/]+(?=\/|$)/,
    "/apps/:id",
  );

  window.gtag("event", "page_view", {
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
