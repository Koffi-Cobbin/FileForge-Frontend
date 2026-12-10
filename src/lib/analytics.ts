export type GoogleAnalyticsEventName =
  | "page_view"
  | "sign_up"
  | "login"
  | "app_created"
  | "app_deleted"
  | "api_key_created"
  | "api_key_revoked"
  | "provider_credentials_saved"
  | "provider_credentials_removed"
  | "docs_section_opened"
  | "docs_downloaded"
  | "provider_section_opened";

export type GoogleAnalyticsEventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: unknown[][];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackGoogleAnalyticsEvent(
  eventName: GoogleAnalyticsEventName,
  data?: GoogleAnalyticsEventData,
): void {
  if (!import.meta.env.PROD || typeof window === "undefined" || !window.gtag) {
    return;
  }

  try {
    window.gtag("event", eventName, data);
  } catch {
    // Analytics must never interfere with app behavior.
  }
}
