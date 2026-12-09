export interface DeveloperProfile {
  id: number;
  email: string;
  full_name: string;
  date_joined: string;
}

export interface App {
  id: number;
  name: string;
  description: string;
  owner_slug: string;
  is_active: boolean;
  api_key_count: number;
  configured_providers: string[];
  created_at: string;
  updated_at: string;
}

export interface ApiKey {
  id: number;
  app: number;
  app_name: string;
  name: string;
  key_prefix: string;
  is_active: boolean;
  last_used_at: string | null;
  expires_at: string | null;
  created_at: string;
}

export interface ApiKeyCreated {
  id: number;
  name: string;
  key_prefix: string;
  raw_key: string;
  expires_at: string | null;
  created_at: string;
}

export interface TokenResponse {
  access: string;
  refresh: string;
  email: string;
  full_name: string;
}

export interface HealthStatus {
  status: string;
  providers: string[];
}

export interface AppProvider {
  id?: number;
  provider: string;
  credentials: Record<string, string>;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AppProviderUpsert {
  provider: string;
  credentials: Record<string, string>;
  is_default?: boolean;
}

export interface Folder {
  name: string;
  path: string;
  created_at?: string;
  updated_at?: string;
}

export interface Collection {
  id: string;
  name: string;
  description?: string;
  asset_count: number;
  created_at: string;
  updated_at: string;
}

export interface FileWithFolder extends File {
  folder: string;
  collection_id: string;
  collection_name: string;
}

export interface ProviderCapabilities {
  name: string;
  supports_direct_upload: boolean;
  supports_streaming: boolean;
  supports_folders: boolean;
  supports_collections: boolean;
}

export interface ProvidersResponse {
  providers: ProviderCapabilities[];
}

export interface SheetEndpoint {
  id: number;
  name: string;
  slug: string;
  spreadsheet_id: string;
  tab_name: string;
  is_public_sheet: boolean;
  allow_get: boolean;
  allow_post: boolean;
  allow_put: boolean;
  allow_delete: boolean;
  read_requires_key: boolean;
  is_active: boolean;
  endpoint_url: string;
  created_at: string;
  updated_at: string;
}

export interface SheetEndpointCreate {
  name: string;
  sheet_url: string;
  tab_name: string;
  is_public_sheet: boolean;
  allow_get: boolean;
  allow_post: boolean;
  allow_put: boolean;
  allow_delete: boolean;
  read_requires_key: boolean;
}

