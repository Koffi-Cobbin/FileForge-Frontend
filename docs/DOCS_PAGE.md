# FileForge API Documentation

Integrate FileForge into your backend architecture.

## Base URL

```text
https://fileforge1.pythonanywhere.com
```

Every API path in this documentation is relative to this host. Set `VITE_API_BASE_URL` at build time to point the console at another deployment.

## Table of Contents

- [Authentication](#authentication)
- [Quickstart](#quickstart)
- [Storage API](#storage-api)
  - [Health and providers](#health-and-providers)
  - [Provider credentials](#provider-credentials)
  - [Files](#files)
  - [Direct upload](#direct-upload)
- [Folders](#folders)
- [Collections](#collections)
- [Google Sheets](#google-sheets)
- [File Status Lifecycle](#file-status-lifecycle)
- [HTTP Status Codes](#http-status-codes)

---

## Authentication

FileForge uses API key authentication for authenticated storage operations. Health and provider discovery are public.

The Storage API is mounted at `/api/`. Use it to upload and manage files and to configure provider credentials. Authenticated requests include a permanent API key:

```http
Authorization: Bearer ffk_YOUR_API_KEY
```

> **Note:** Never make authenticated storage API calls from a browser. Always proxy them through your own backend. The public discovery endpoints `/api/health/` and `/api/providers/` are safe to call directly and require no API key.

---

## Quickstart

Get from zero to your first file upload in five steps.

### 1. Create an account

Sign up to FileForge. Your developer account gives you access to the dashboard.

### 2. Create an App

From the Apps page, create a new App. Each App gets a unique owner slug used to scope all its files.

### 3. Generate an API key

Open your App and create an API key. Copy the raw key immediately — it is shown only once. This key is your authentication token for all Storage API requests, passed as `Authorization: Bearer ffk_YOUR_KEY`.

### 4. Register provider credentials

Before uploading, tell FileForge which storage backend to use by posting your provider credentials. Set `is_default: true` to use this provider automatically.

```http
POST /api/credentials/
Authorization: Bearer ffk_YOUR_KEY
Content-Type: application/json
```

```json
{
  "provider": "cloudinary",
  "credentials": {
    "cloud_name": "my-cloud",
    "api_key": "123456789",
    "api_secret": "my-secret"
  },
  "is_default": true
}
```

Response: `201 Created`

### 5. Upload a file

Use your API key to call the Storage API from your backend. The provider you registered will be used to store the file.

```http
POST /api/files/
Authorization: Bearer ffk_YOUR_KEY
Content-Type: multipart/form-data

file: @photo.jpg
provider: cloudinary
```

Response: `202 Accepted` with `status: "pending"`.

---

## Storage API

Most endpoints are authenticated with an API key:

```http
Authorization: Bearer ffk_YOUR_KEY
```

The owner is resolved automatically from the key — no extra header is required. `GET /api/health/` and `GET /api/providers/` are public exceptions.

### Endpoint overview

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health/` | Liveness probe — no authentication required. |
| `GET` | `/api/providers/` | List registered providers and their capabilities (public). |
| `GET` | `/api/credentials/` | List provider credentials for the calling App. |
| `POST` | `/api/credentials/` | Create or update (upsert) credentials for a provider. |
| `GET` | `/api/credentials/{id}/` | Get a single credential. |
| `PATCH` | `/api/credentials/{id}/` | Partially update a credential, or fully replace it with `PUT`. |
| `DELETE` | `/api/credentials/{id}/` | Delete a credential record. |
| `GET` | `/api/files/` | List files for the calling App. |
| `POST` | `/api/files/` | Upload a file. |
| `GET` | `/api/files/{id}/` | Get a file record. |
| `PATCH` | `/api/files/{id}/` | Rename a file. |
| `DELETE` | `/api/files/{id}/` | Delete a file and its provider object. |
| `POST` | `/api/files/direct-upload/` | Initiate a direct upload for large files. |
| `POST` | `/api/files/direct-upload/complete/` | Finalize a direct upload. |

### Health and providers

#### `GET /api/health/`

Liveness probe — no authentication required.

**Response — `200 OK`**

```json
{
  "status": "ok",
  "providers": ["cloudinary", "google_drive"]
}
```

#### `GET /api/providers/`

Public — no authentication required. List registered providers and their capabilities.

**Response — `200 OK`**

```json
{
  "providers": [
    {
      "name": "cloudinary",
      "supports_direct_upload": true,
      "supports_streaming": false,
      "supports_folders": true,
      "supports_collections": true
    },
    {
      "name": "google_drive",
      "supports_direct_upload": true,
      "supports_streaming": true,
      "supports_folders": true,
      "supports_collections": false
    }
  ]
}
```

### Provider credentials

#### `GET /api/credentials/`

List provider credentials for the calling App.

**Response — `200 OK`**

```json
[
  {
    "id": 1,
    "owner": "app_xk3m9pq7rz1c",
    "provider": "cloudinary",
    "credentials": {
      "cloud_name": "my-cloud",
      "api_key": "123"
    },
    "is_default": true,
    "created_at": "2026-04-27T09:00:00Z",
    "updated_at": "2026-04-27T09:00:00Z"
  }
]
```

#### `POST /api/credentials/`

Create or update (upsert) credentials for a provider.

**Request**

```json
{
  "provider": "cloudinary",
  "credentials": {
    "cloud_name": "my-cloud",
    "api_key": "123456789",
    "api_secret": "secret"
  },
  "is_default": true
}
```

**Response — `201 Created`**

```json
{
  "id": 1,
  "owner": "app_xk3m9pq7rz1c",
  "provider": "cloudinary",
  "credentials": {
    "cloud_name": "my-cloud",
    "api_key": "123456789",
    "api_secret": "secret"
  },
  "is_default": true,
  "created_at": "2026-04-27T09:00:00Z",
  "updated_at": "2026-04-27T09:00:00Z"
}
```

#### `GET /api/credentials/{id}/`

Get a single credential. Returns `404` if the credential belongs to a different App.

#### `PATCH /api/credentials/{id}/`

Partially update a credential. A `PUT` request on the same path fully replaces it.

#### `DELETE /api/credentials/{id}/`

Delete a credential record.

**Response — `204 No Content`**

### Files

#### `GET /api/files/`

List files for the calling App. Filter with `?provider=cloudinary`.

**Response — `200 OK`**

```json
[
  {
    "id": 42,
    "name": "photo.jpg",
    "size": 204800,
    "content_type": "image/jpeg",
    "provider": "cloudinary",
    "provider_file_id": "photo",
    "url": "https://res.cloudinary.com/my-cloud/image/upload/photo.jpg",
    "status": "completed",
    "error_message": "",
    "owner": "app_xk3m9pq7rz1c",
    "metadata": {
      "resource_type": "image",
      "bytes": 204800
    },
    "upload_strategy": "async",
    "created_at": "2026-04-27T12:00:00Z",
    "updated_at": "2026-04-27T12:00:05Z"
  }
]
```

#### `POST /api/files/`

Upload a file (default limit: `5 MB`).

- `mode: "async"` (default) returns `202` and queues the upload.
- `mode: "sync"` blocks until the upload finishes and returns `200`.

**Upload to root**

```json
{
  "file": "<binary>",
  "provider": "cloudinary",
  "name": "document.pdf",
  "mode": "async"
}
```

**Upload to a folder**

```json
{
  "file": "<binary>",
  "provider": "cloudinary",
  "folder": "products/shoes"
}
```

**Upload and add to a collection**

```json
{
  "file": "<binary>",
  "provider": "cloudinary",
  "collection_id": "12345"
}
```

**Response — `202 Accepted` with `mode: "async"`**

```json
{
  "id": 44,
  "name": "document.pdf",
  "status": "pending",
  "provider": "cloudinary",
  "folder": "products/shoes",
  "collection_id": null
}
```

**Response — `200 OK` with `mode: "sync"`**

```json
{
  "id": 43,
  "name": "report.pdf",
  "status": "completed",
  "provider": "cloudinary",
  "folder": "products/shoes",
  "collection_id": "12345",
  "url": "https://res.cloudinary.com/my-cloud/raw/upload/report.pdf"
}
```

**Fields**

| Field | Required | Description |
| --- | --- | --- |
| `file` | Yes | File binary. |
| `provider` | Yes | Provider name, for example `cloudinary` or `google_drive`. |
| `name` | No | Display name for the file. |
| `folder` | No | Folder path, for example `products/shoes`. The folder is created if it does not exist. |
| `collection_id` | No | Collection to add the file to after upload. |
| `mode` | No | `"async"` or `"sync"`. Defaults to `"async"`. |

> **Async mode:** Poll `GET /api/files/{id}/` until `status` is `"completed"` or `"failed"`. On failure, read `error_message`.
>
> **Sync mode:** Blocks until the provider upload finishes. No polling is needed. Returns `502` if the provider rejects the upload.

#### `GET /api/files/{id}/`

Get a file record. Returns `404` if the file belongs to a different App.

**Response — `200 OK`**

```json
{
  "id": 44,
  "status": "completed",
  "provider_file_id": "document",
  "url": "https://res.cloudinary.com/my-cloud/raw/upload/document.pdf"
}
```

#### `PATCH /api/files/{id}/`

Rename a file. The name is also updated on the provider.

**Request**

```json
{
  "name": "new-name.pdf"
}
```

#### `DELETE /api/files/{id}/`

Delete the file record and the underlying object from the provider.

**Response — `204 No Content`**

### Direct upload

#### `POST /api/files/direct-upload/`

Initiate a direct upload for large files. Returns a pre-signed upload ticket.

**Standard upload**

```json
{
  "name": "large-video.mp4",
  "provider": "cloudinary",
  "size": 52428800,
  "content_type": "video/mp4"
}
```

**Upload to a folder**

```json
{
  "name": "product-demo.mp4",
  "provider": "cloudinary",
  "size": 104857600,
  "content_type": "video/mp4",
  "folder": "products/videos"
}
```

**Response — `201 Created`**

```json
{
  "file_id": 44,
  "upload_url": "https://api.cloudinary.com/v1_1/my-cloud/video/upload",
  "method": "POST",
  "fields": {
    "timestamp": "1745744400",
    "public_id": "large-video",
    "api_key": "123456789",
    "signature": "abc123..."
  },
  "headers": {},
  "expires_in": null,
  "provider_ref": {
    "public_id": "large-video",
    "resource_type": "video"
  }
}
```

> After receiving the ticket, upload directly to `upload_url` using the returned `method` and `fields`. Then call `/direct-upload/complete/` to finalize. Use the `folder` parameter to upload to a specific folder path.

#### `POST /api/files/direct-upload/complete/`

Finalize a direct upload after the client has finished uploading.

**Request**

```json
{
  "file_id": 44,
  "provider_file_id": "large-video",
  "provider_response": {
    "public_id": "large-video",
    "secure_url": "https://res.cloudinary.com/...",
    "resource_type": "video",
    "bytes": 52428800
  }
}
```

**Response — `200 OK`**

```json
{
  "id": 44,
  "status": "completed",
  "provider_file_id": "large-video",
  "url": "https://res.cloudinary.com/my-cloud/video/upload/large-video.mp4",
  "upload_strategy": "direct"
}
```

---

## Folders

Organise files into a folder hierarchy. Only available for providers that support folders, such as Cloudinary and Google Drive.

> **Note:** Folders are a provider-level concept. Not all providers support folders — check provider capabilities. Cloudinary and Google Drive support folders. When you upload a file with a `folder` parameter, the file is stored in that folder on the provider.

### Guide 1 — Upload a file to a folder

Add the `folder` parameter to your upload request. The folder is created automatically if it does not exist.

**Request — `POST /api/files/`**

```json
{
  "file": "<binary>",
  "provider": "cloudinary",
  "folder": "products/shoes"
}
```

**Response — `200 OK`**

```json
{
  "id": 44,
  "name": "shoe-photo.jpg",
  "status": "completed",
  "provider": "cloudinary",
  "folder": "products/shoes",
  "url": "https://res.cloudinary.com/my-cloud/image/upload/products/shoes/shoe-photo.jpg"
}
```

### Guide 2 — List all folders

Retrieve all folders for a provider to see what folder structure exists.

**Request — `GET /api/folders/?provider=cloudinary`**

```json
{
  "folders": [
    {
      "path": "products/shoes",
      "name": "shoes",
      "file_count": 12
    },
    {
      "path": "products/videos",
      "name": "videos",
      "file_count": 5
    },
    {
      "path": "banners",
      "name": "banners",
      "file_count": 3
    }
  ]
}
```

### Guide 3 — List files in a folder

Use the `folder` query parameter to filter files by folder path.

**Request — `GET /api/files/?provider=cloudinary&folder=products/shoes`**

```json
[
  {
    "id": 44,
    "name": "shoe-photo.jpg",
    "provider": "cloudinary",
    "folder": "products/shoes",
    "url": "https://res.cloudinary.com/..."
  }
]
```

### Folder endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/folders/` | List all folders for a provider. |
| `POST` | `/api/folders/` | Create a new folder. |
| `DELETE` | `/api/folders/{path}/` | Delete a folder and all its contents. |

#### `GET /api/folders/`

List all folders for a provider. Only supported for providers with `supports_folders=true`.

Query parameter: `?provider=cloudinary` (required).

**Response — `200 OK`**

```json
{
  "folders": [
    {
      "path": "products/shoes",
      "name": "shoes",
      "file_count": 12
    },
    {
      "path": "products/videos",
      "name": "videos",
      "file_count": 5
    },
    {
      "path": "banners",
      "name": "banners",
      "file_count": 3
    }
  ]
}
```

#### `POST /api/folders/`

Create a new folder. Only supported for providers with `supports_folders=true`.

**Request**

```json
{
  "provider": "cloudinary",
  "path": "products/electronics"
}
```

**Response — `201 Created`**

```json
{
  "path": "products/electronics",
  "name": "electronics",
  "file_count": 0
}
```

#### `DELETE /api/folders/{path}/`

Delete a folder and all its contents. Only supported for providers with `supports_folders=true`.

> **Warning:** This action is irreversible. All files in the folder will be permanently deleted.

**Response — `204 No Content`**

---

## Collections

Group related files into collections. Only available for providers that support collections, such as Cloudinary.

> **Note:** Collections are virtual groupings — files remain in their original location but can be accessed through the collection. Currently only Cloudinary supports collections. Use collections to organise files for campaigns, projects, or any logical grouping.

### Guide 1 — Create a collection

Create a new collection to group related files together.

**Request — `POST /api/collections/`**

```json
{
  "provider": "cloudinary",
  "name": "Summer Campaign 2026"
}
```

**Response — `201 Created`**

```json
{
  "id": "abc123",
  "name": "Summer Campaign 2026",
  "file_count": 0
}
```

### Guide 2 — Upload a file and add it to a collection

Add the `collection_id` parameter to your upload request to automatically add the file to a collection after upload.

**Request — `POST /api/files/`**

```json
{
  "file": "<binary>",
  "provider": "cloudinary",
  "collection_id": "12345"
}
```

**Response — `200 OK`**

```json
{
  "id": 45,
  "name": "banner.png",
  "status": "completed",
  "provider": "cloudinary",
  "collection_id": "12345",
  "url": "https://res.cloudinary.com/my-cloud/image/upload/banner.png"
}
```

### Guide 3 — Add an existing file to a collection

Use `POST /api/collections/{id}/assets/` to add an already uploaded file to a collection.

**Request — `POST /api/collections/12345/assets/`**

```json
{
  "file_id": 44
}
```

**Response — `200 OK`**

```json
{
  "detail": "File added to collection successfully."
}
```

### Guide 4 — List files in a collection

Retrieve all files in a collection using the collection ID.

**Request — `GET /api/collections/12345/`**

```json
{
  "id": "12345",
  "name": "Product Photos",
  "files": [
    {
      "id": 42,
      "name": "shoe-1.jpg",
      "url": "https://res.cloudinary.com/..."
    },
    {
      "id": 43,
      "name": "shoe-2.jpg",
      "url": "https://res.cloudinary.com/..."
    }
  ]
}
```

### Collection endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/collections/` | List all collections for a provider. |
| `POST` | `/api/collections/` | Create a new collection. |
| `GET` | `/api/collections/{id}/` | Get collection details and its files. |
| `POST` | `/api/collections/{id}/assets/` | Add a file to a collection. |
| `DELETE` | `/api/collections/{id}/assets/` | Remove a file from a collection. |

#### `GET /api/collections/`

List all collections for a provider. Only supported for providers with `supports_collections=true`.

Query parameter: `?provider=cloudinary` (required).

**Response — `200 OK`**

```json
{
  "collections": [
    {
      "id": "12345",
      "name": "Product Photos",
      "file_count": 25
    },
    {
      "id": "67890",
      "name": "Marketing Banners",
      "file_count": 8
    }
  ]
}
```

#### `POST /api/collections/`

Create a new collection. Only supported for providers with `supports_collections=true`.

**Request**

```json
{
  "provider": "cloudinary",
  "name": "Summer Campaign 2026"
}
```

**Response — `201 Created`**

```json
{
  "id": "abc123",
  "name": "Summer Campaign 2026",
  "file_count": 0
}
```

#### `GET /api/collections/{id}/`

Get collection details and a list of files in the collection.

**Response — `200 OK`**

```json
{
  "id": "12345",
  "name": "Product Photos",
  "files": [
    {
      "id": 42,
      "name": "shoe-1.jpg",
      "url": "https://res.cloudinary.com/..."
    },
    {
      "id": 43,
      "name": "shoe-2.jpg",
      "url": "https://res.cloudinary.com/..."
    }
  ]
}
```

#### `POST /api/collections/{id}/assets/`

Add a file to a collection.

**Request**

```json
{
  "file_id": 44
}
```

**Response — `200 OK`**

```json
{
  "detail": "File added to collection successfully."
}
```

#### `DELETE /api/collections/{id}/assets/`

Remove a file from a collection.

**Request**

```json
{
  "file_id": 44
}
```

**Response — `200 OK`**

```json
{
  "detail": "File removed from collection successfully."
}
```

---

## Google Sheets

Expose a Google Sheets tab as an API endpoint for reading and writing rows.

Create and manage sheet endpoints from the App Detail page in the console. Each endpoint has a unique slug, such as `/api/sheets/people/`.

> **Access:** `GET` requests are public unless the endpoint requires an API key. Writes always require the owning App's API key, passed as `Authorization: Bearer ffk_YOUR_API_KEY`. Keep API keys on your server and never expose them in browser code.
>
> **Google permissions:** Public sheets must be publicly accessible. For private sheets, share the sheet with the service-account email shown in the App Detail page. Grant Viewer access for reads and Editor access for writes.
>
> **Data format:** The first row contains unique, non-empty column names. Values are returned as strings. Each row has an `_id` — the Google Sheets row number, starting at `2`. IDs can shift after deletions. Writes use RAW input mode, so cell values are not evaluated as formulas.

### Sheet data endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/sheets/{slug}/` | Read a sheet with pagination and optional column filters. |
| `GET` | `/api/sheets/{slug}/{row_id}/` | Read a single row. |
| `POST` | `/api/sheets/{slug}/` | Append a row. |
| `PUT` | `/api/sheets/{slug}/{row_id}/` | Update only the supplied columns in a row. |
| `DELETE` | `/api/sheets/{slug}/{row_id}/` | Delete a row. |

#### `GET /api/sheets/{slug}/`

Read a sheet with pagination and optional column filters.

`GET` is anonymous by default. If the endpoint has `read_requires_key` enabled, send the owning App's API key.

**Request**

```http
GET /api/sheets/people/?limit=100&offset=0
```

**Response — `200 OK`**

```json
{
  "count": 2,
  "results": [
    {
      "_id": 2,
      "Name": "Ada",
      "Age": "36"
    },
    {
      "_id": 3,
      "Name": "Grace",
      "Age": "40"
    }
  ]
}
```

#### `GET /api/sheets/{slug}/{row_id}/`

Read a single row. Row IDs are Google Sheets row numbers, starting at `2`.

**Response — `200 OK`**

```json
{
  "_id": 2,
  "Name": "Ada",
  "Age": "36"
}
```

#### `POST /api/sheets/{slug}/`

Append a row. Include column names from the sheet's first row.

**Request**

```http
POST /api/sheets/people/
Authorization: Bearer ffk_YOUR_API_KEY
Content-Type: application/json
```

```json
{
  "Name": "Ada",
  "Age": "36"
}
```

**Response — `201 Created`**

```json
{
  "_id": 4,
  "Name": "Ada",
  "Age": "36"
}
```

#### `PUT /api/sheets/{slug}/{row_id}/`

Update only the supplied columns in a row.

**Request**

```http
PUT /api/sheets/people/2/
Authorization: Bearer ffk_YOUR_API_KEY
Content-Type: application/json
```

```json
{
  "Age": "37"
}
```

**Response — `200 OK`**

```json
{
  "_id": 2,
  "Name": "Ada",
  "Age": "37"
}
```

#### `DELETE /api/sheets/{slug}/{row_id}/`

Delete a row. The header row (row 1) cannot be changed or deleted.

> **Note:** Returns `204 No Content` on success. Row IDs may shift after deletion, so do not treat them as permanent identifiers.

**Response — `204 No Content`**

### Pagination, filters, and limits

List reads accept:

- `limit` — default `100`, maximum `1000` by default.
- `offset` — default `0`.
- A query parameter named after a column to filter by an exact value. Filter values are case-insensitive.

Unknown columns and invalid pagination values return `400`.

**Request — first page (2 rows)**

```http
GET /api/sheets/people/?limit=2&offset=0
Authorization: Bearer ffk_YOUR_API_KEY
```

**Response — `200 OK`**

```json
{
  "count": 3,
  "results": [
    {
      "_id": 2,
      "Name": "Ada",
      "Status": "active"
    },
    {
      "_id": 3,
      "Name": "Grace",
      "Status": "active"
    }
  ]
}
```

**Request — next page, filtered by column**

```http
GET /api/sheets/people/?Status=active&limit=2&offset=2
Authorization: Bearer ffk_YOUR_API_KEY
```

**Response — `200 OK`**

```json
{
  "count": 3,
  "results": [
    {
      "_id": 4,
      "Name": "Linus",
      "Status": "active"
    }
  ]
}
```

Sheets are limited to 50 columns and 10,000 data rows. Write requests accept JSON objects (up to 200 fields and 100 KB); individual string cell values are limited to 50,000 characters.

---

## File Status Lifecycle

Files transition through the following states after upload:

```text
pending → uploading → completed
                    ↘ failed
```

After a `202 Accepted`, poll `GET /api/files/{id}/` until `status` is `completed` or `failed`. On failure, read `error_message`.

---

## HTTP Status Codes

| Code | Name | Description |
| --- | --- | --- |
| `200` | OK | Request succeeded. |
| `201` | Created | Resource created. |
| `202` | Accepted | File upload queued — poll for completion. |
| `204` | No Content | Delete succeeded. |
| `400` | Bad Request | Validation error or unsupported provider operation. |
| `401` | Unauthorized | Missing, invalid, revoked, or expired API key. |
| `403` | Forbidden | Valid authentication but insufficient permissions for this resource. |
| `404` | Not Found | Resource not found or belongs to a different App. |
| `405` | Method Not Allowed | The method is disabled for this sheet endpoint. |
| `409` | Conflict | Spreadsheet write lock timed out; retry the request. |
| `413` | Request Entity Too Large | File, sheet, or request body exceeds its size limit. |
| `429` | Too Many Requests | Rate limit exceeded. |
| `502` | Bad Gateway | The external provider or Google Sheets returned an error. |
| `503` | Service Unavailable | Google Sheets quota is exhausted. |
| `504` | Gateway Timeout | Google Sheets did not respond before the timeout. |
