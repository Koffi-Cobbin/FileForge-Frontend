export interface PageSection {
  id: string;
  label: string;
}

export const PROVIDER_SECTIONS: PageSection[] = [
  { id: "overview", label: "Overview" },
  { id: "how-it-works", label: "How It Works" },
  { id: "cloudinary", label: "Cloudinary" },
  { id: "google-drive", label: "Google Drive" },
];

export const DOC_SECTIONS: PageSection[] = [
  { id: "authentication", label: "Authentication" },
  { id: "quickstart", label: "Quickstart" },
  { id: "storage-api", label: "Storage API" },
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
