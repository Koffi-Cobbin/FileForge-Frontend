import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import { App, ApiKey, ApiKeyCreated, AppProvider, AppProviderUpsert } from "@/lib/types";
import { trackGoogleAnalyticsEvent } from "@/lib/analytics";

export function useApps() {
  const queryClient = useQueryClient();

  const appsQuery = useQuery({
    queryKey: queryKeys.apps.all,
    queryFn: () => apiFetch<App[]>("/auth/apps/"),
  });

  const createApp = useMutation({
    mutationFn: (data: Partial<App>) => apiFetch<App>("/auth/apps/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      trackGoogleAnalyticsEvent("app_created");
      queryClient.invalidateQueries({ queryKey: queryKeys.apps.all });
    },
  });

  return {
    apps: appsQuery.data,
    isLoading: appsQuery.isLoading,
    createApp,
  };
}

export function useAppDetail(appId: string | number) {
  const queryClient = useQueryClient();

  const appQuery = useQuery({
    queryKey: queryKeys.apps.detail(appId),
    queryFn: () => apiFetch<App>(`/auth/apps/${appId}/`),
    enabled: !!appId,
  });

  const keysQuery = useQuery({
    queryKey: queryKeys.apps.keys(appId),
    queryFn: () => apiFetch<ApiKey[]>(`/auth/apps/${appId}/keys/`),
    enabled: !!appId,
  });

  const providersQuery = useQuery({
    queryKey: queryKeys.apps.providers(appId),
    queryFn: () => apiFetch<AppProvider[]>(`/auth/apps/${appId}/providers/`),
    enabled: !!appId,
  });

  const updateApp = useMutation({
    mutationFn: (data: Partial<App>) => apiFetch<App>(`/auth/apps/${appId}/`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.apps.detail(appId), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.apps.all });
    },
  });

  const deleteApp = useMutation({
    mutationFn: () => apiFetch(`/auth/apps/${appId}/`, {
      method: "DELETE",
    }),
    onSuccess: () => {
      trackGoogleAnalyticsEvent("app_deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.apps.all });
    },
  });

  const createKey = useMutation({
    mutationFn: (data: any) => apiFetch<ApiKeyCreated>(`/auth/apps/${appId}/keys/`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      trackGoogleAnalyticsEvent("api_key_created");
      queryClient.invalidateQueries({ queryKey: queryKeys.apps.keys(appId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.apps.detail(appId) });
    },
  });

  const revokeKey = useMutation({
    mutationFn: (keyId: number) => apiFetch<{ detail: string }>(`/auth/apps/${appId}/keys/${keyId}/revoke/`, {
      method: "POST",
    }),
    onSuccess: () => {
      trackGoogleAnalyticsEvent("api_key_revoked");
      queryClient.invalidateQueries({ queryKey: queryKeys.apps.keys(appId) });
    },
  });

  const upsertProvider = useMutation({
    mutationFn: ({ provider, data, isExisting }: { provider: string; data: AppProviderUpsert; isExisting: boolean }) =>
      isExisting
        ? apiFetch<AppProvider>(`/auth/apps/${appId}/providers/${provider}/`, {
            method: "PATCH",
            body: JSON.stringify(data),
          })
        : apiFetch<AppProvider>(`/auth/apps/${appId}/providers/`, {
            method: "POST",
            body: JSON.stringify(data),
          }),
    onSuccess: () => {
      trackGoogleAnalyticsEvent("provider_credentials_saved");
      queryClient.invalidateQueries({ queryKey: queryKeys.apps.providers(appId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.apps.detail(appId) });
    },
  });

  const deleteProvider = useMutation({
    mutationFn: (provider: string) =>
      apiFetch(`/auth/apps/${appId}/providers/${provider}/`, { method: "DELETE" }),
    onSuccess: () => {
      trackGoogleAnalyticsEvent("provider_credentials_removed");
      queryClient.invalidateQueries({ queryKey: queryKeys.apps.providers(appId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.apps.detail(appId) });
    },
  });

  return {
    app: appQuery.data,
    isLoadingApp: appQuery.isLoading,
    keys: keysQuery.data,
    isLoadingKeys: keysQuery.isLoading,
    providers: providersQuery.data,
    isLoadingProviders: providersQuery.isLoading,
    updateApp,
    deleteApp,
    createKey,
    revokeKey,
    upsertProvider,
    deleteProvider,
  };
}
