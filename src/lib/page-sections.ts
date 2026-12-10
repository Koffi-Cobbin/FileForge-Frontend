import { PROVIDER_DETAILS } from "./provider-details";

export interface PageSection {
  id: string;
  label: string;
}

const PROVIDER_PAGE_SECTIONS: PageSection[] = PROVIDER_DETAILS.map((provider) => ({
  id: provider.sectionId,
  label: provider.name,
}));

export const PROVIDER_SECTIONS: PageSection[] = [
  { id: "overview", label: "Overview" },
  { id: "how-it-works", label: "How It Works" },
  ...PROVIDER_PAGE_SECTIONS,
];

export const DOC_SECTIONS: PageSection[] = [
  { id: "authentication", label: "Authentication" },
  { id: "quickstart", label: "Quickstart" },
  { id: "storage-api", label: "Storage API" },
  { id: "direct-upload", label: "Direct Upload" },
  { id: "folders", label: "Folders" },
  { id: "collections", label: "Collections" },
  { id: "google-sheets", label: "Google Sheets" },
  { id: "file-status", label: "File Status" },
  { id: "http-status", label: "HTTP Status Codes" },
];

export const SECTION_PAGES = [
  { path: "/providers", label: "Providers", sections: PROVIDER_SECTIONS },
  { path: "/docs", label: "Docs", sections: DOC_SECTIONS },
] as const;
