import { useQuery } from "@tanstack/react-query";
import { fetchPublicProviders } from "@/lib/providers-api";
import { queryKeys } from "@/lib/queryKeys";

export function useProviders() {
  return useQuery({
    queryKey: queryKeys.providers.public,
    queryFn: ({ signal }) => fetchPublicProviders(signal),
    staleTime: 5 * 60_000,
  });
}
