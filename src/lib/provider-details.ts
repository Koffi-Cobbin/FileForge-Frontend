import type { ElementType } from "react";
import { Cloud, HardDrive } from "lucide-react";

export interface ProviderCredentialField {
  field: string;
  description: string;
}

export interface ProviderDetail {
  id: string;
  sectionId: string;
  name: string;
  tagline: string;
  description: string;
  icon: ElementType;
  iconColor: string;
  supportsDirectUpload: boolean;
  supportsStreaming: boolean;
  supportsFolders: boolean;
  supportsCollections: boolean;
  supportedTypes: string[];
  credentialNote: string;
  credentials: ProviderCredentialField[];
  notes: string[];
}

export const PROVIDER_DETAILS: ProviderDetail[] = [
  {
    id: "cloudinary",
    sectionId: "cloudinary",
    name: "Cloudinary",
    tagline: "Media management & delivery",
    description:
      "Cloudinary is a cloud-based media platform optimised for images and videos. It handles upload, storage, transformation, and CDN delivery. FileForge uses the Cloudinary Upload API to store files and can return a permanent CDN URL once upload completes.",
    icon: Cloud,
    iconColor: "text-blue-500",
    supportsDirectUpload: true,
    supportsStreaming: false,
    supportsFolders: true,
    supportsCollections: true,
    supportedTypes: [
      "Images (JPEG, PNG, GIF, WebP, AVIF, …)",
      "Videos (MP4, MOV, AVI, …)",
      "Raw files (PDF, ZIP, CSV, …)",
    ],
    credentialNote:
      "Provide either a Cloudinary URL or all three individual credential fields. Partial sets are rejected.",
    credentials: [
      {
        field: "url",
        description:
          "Alternative to the individual fields: cloudinary://api_key:api_secret@cloud_name.",
      },
      {
        field: "cloud_name",
        description:
          "Your Cloudinary cloud name, visible in the Cloudinary dashboard.",
      },
      {
        field: "api_key",
        description: "API key from Cloudinary → Settings → API Keys.",
      },
      {
        field: "api_secret",
        description:
          "API secret paired with your API key. Treat this like a password.",
      },
    ],
    notes: [
      "Files are stored under your Cloudinary account and count toward your Cloudinary plan limits.",
      "Direct upload (large files) uses Cloudinary's signed upload flow — FileForge generates the signature server-side so your secret is never exposed.",
      "Returned URLs are permanent Cloudinary CDN links (res.cloudinary.com/…).",
      "Supports folders for organising files in a hierarchy and collections for grouping related assets.",
    ],
  },
  {
    id: "google_drive",
    sectionId: "google-drive",
    name: "Google Drive",
    tagline: "Cloud file storage by Google",
    description:
      "Google Drive is Google's general-purpose file storage. FileForge supports OAuth 2.0 refresh tokens for personal Drive accounts and service accounts for Google Workspace or shared drives. Files are stored in the Drive account you authorize and can optionally be organised into a specific folder.",
    icon: HardDrive,
    iconColor: "text-green-500",
    supportsDirectUpload: true,
    supportsStreaming: true,
    supportsFolders: true,
    supportsCollections: false,
    supportedTypes: [
      "Any file type (Drive stores files in their original format)",
    ],
    credentialNote:
      "Provide either all three OAuth2 fields or one service-account field. folder_id is optional.",
    credentials: [
      {
        field: "oauth2_client_id",
        description:
          "OAuth2 mode: the Client ID from Google Cloud Console → APIs & Services → Credentials.",
      },
      {
        field: "oauth2_client_secret",
        description:
          "OAuth2 mode: the Client Secret paired with your Client ID. Treat this like a password.",
      },
      {
        field: "oauth2_refresh_token",
        description:
          "OAuth2 mode: a long-lived refresh token obtained by completing the OAuth consent flow.",
      },
      {
        field: "service_account_json",
        description:
          "Service-account mode: the JSON key as a string or object. Use this or service_account_file.",
      },
      {
        field: "service_account_file",
        description:
          "Service-account mode: filesystem path to the JSON key file. Use this or service_account_json.",
      },
      {
        field: "folder_id",
        description:
          "Optional parent Drive folder ID. Leave blank to upload to the authorized account's root.",
      },
    ],
    notes: [
      "Create an OAuth 2.0 Client ID of type 'Web application' or 'Desktop app' in Google Cloud Console and enable the Google Drive API.",
      "For service-account mode, share the target Drive folder with the service-account email address.",
      "Each App must provide one complete auth mode. Partial sets are rejected and there is no environment fallback.",
      "Files uploaded without folder_id go to the authorized account's root; for service accounts this may not be visible in Drive.",
      "Supports folders for organising files and native range-aware streaming for audio and video.",
    ],
  },
];

export const PROVIDER_DETAILS_BY_ID: Record<string, ProviderDetail> =
  Object.fromEntries(PROVIDER_DETAILS.map((detail) => [detail.id, detail]));
