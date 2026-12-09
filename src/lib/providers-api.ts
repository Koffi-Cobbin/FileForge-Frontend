import { API_BASE_URL } from "./api";
import type { ProvidersResponse } from "./types";

/**
 * Fetch the public provider registry.
 *
 * This endpoint requires no API key, so it deliberately uses a plain `fetch`
 * instead of `apiFetch` (which attaches the developer JWT when one exists).
 */
export async function fetchPublicProviders(
  signal?: AbortSignal
): Promise<ProvidersResponse> {
  const res = await fetch(`${API_BASE_URL}/api/providers/`, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Failed to load providers (${res.status})`);
  }

  return res.json();
}
