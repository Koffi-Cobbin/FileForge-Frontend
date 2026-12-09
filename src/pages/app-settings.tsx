import { useRoute, useLocation, Link } from "wouter";
import { useAppDetail } from "@/hooks/use-apps";
import { useProviders } from "@/hooks/use-providers";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, AlertTriangle, Cloud, HardDrive, Database, Plus, Trash2, Pencil, Star, TableProperties, Copy, ExternalLink } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import type { LucideIcon } from "lucide-react";
import type { AppProvider, SheetEndpoint, SheetEndpointCreate } from "@/lib/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// ── Static provider metadata ─────────────────────────────────────────────────

interface ProviderMeta {
  name: string;
  icon: LucideIcon;
  iconColor: string;
}

const PROVIDER_META: Record<string, ProviderMeta> = {
  cloudinary:   { name: "Cloudinary",   icon: Cloud,      iconColor: "text-blue-500"  },
  google_drive: { name: "Google Drive", icon: HardDrive,  iconColor: "text-green-500" },
};

interface CredentialField {
  field: string;
  label: string;
  placeholder: string;
  required: boolean;
  isSecret?: boolean;
}

const PROVIDER_FIELDS: Record<string, CredentialField[]> = {
  cloudinary: [
    { field: "cloud_name",  label: "Cloud Name",  placeholder: "my-cloud",    required: true  },
    { field: "api_key",     label: "API Key",      placeholder: "123456789",   required: true, isSecret: true },
    { field: "api_secret",  label: "API Secret",   placeholder: "my-secret",   required: true, isSecret: true },
  ],
  google_drive: [
    { field: "oauth2_client_id",      label: "OAuth2 Client ID",      placeholder: "client-id.apps.googleusercontent.com", required: true  },
    { field: "oauth2_client_secret",  label: "OAuth2 Client Secret",  placeholder: "client-secret",                        required: true, isSecret: true },
    { field: "oauth2_refresh_token",  label: "OAuth2 Refresh Token",  placeholder: "refresh-token",                        required: true, isSecret: true },
    { field: "folder_id",             label: "Folder ID",             placeholder: "Abc123 (optional)",                    required: false },
  ],
};

const AVAILABLE_PROVIDERS = Object.keys(PROVIDER_FIELDS);

// ── Settings form ─────────────────────────────────────────────────────────────

const settingsSchema = z.object({
  name:        z.string().min(2, "Name must be at least 2 characters").max(50),
  description: z.string().min(0).max(200),
  is_active:   z.boolean(),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

// ── Provider credential dialog ────────────────────────────────────────────────

interface ProviderDialogProps {
  open: boolean;
  onClose: () => void;
  existing: AppProvider | null;
  configuredProviders: string[];
  availableProviders: string[];
  onSave: (provider: string, credentials: Record<string, string>, isDefault: boolean, isExisting: boolean) => void;
  isPending: boolean;
}

function ProviderDialog({ open, onClose, existing, configuredProviders, availableProviders, onSave, isPending }: ProviderDialogProps) {
  const isEditing = !!existing;
  const [selectedProvider, setSelectedProvider] = useState(existing?.provider ?? "");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [isDefault, setIsDefault] = useState(existing?.is_default ?? false);

  useEffect(() => {
    if (open) {
      setSelectedProvider(existing?.provider ?? "");
      setIsDefault(existing?.is_default ?? false);
      setFields(existing?.credentials ? { ...existing.credentials } : {});
    }
  }, [open, existing]);

  const providerFields = PROVIDER_FIELDS[selectedProvider] ?? [];

  const handleSubmit = () => {
    const credentials: Record<string, string> = {};
    for (const f of providerFields) {
      const value = fields[f.field] ?? "";
      if (isEditing) {
        if (value && value !== "***") {
          credentials[f.field] = value;
        }
      } else {
        if (f.required && !value) {
          toast.error(`${f.label} is required`);
          return;
        }
        if (value) credentials[f.field] = value;
      }
    }
    onSave(selectedProvider, credentials, isDefault, isEditing);
  };

  const availableToAdd = availableProviders.filter(
    (p) => !configuredProviders.includes(p) || p === existing?.provider
  );

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? `Edit ${PROVIDER_META[selectedProvider]?.name ?? selectedProvider}` : "Add Provider"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update credentials. Leave a field blank to keep its current value."
              : "Configure credentials for a storage backend."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {!isEditing && (
            <div className="space-y-2">
              <Label>Provider</Label>
              <Select value={selectedProvider} onValueChange={(v) => { setSelectedProvider(v); setFields({}); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a provider" />
                </SelectTrigger>
                <SelectContent>
                  {availableToAdd.map((p) => {
                    const meta = PROVIDER_META[p] ?? { name: p };
                    return <SelectItem key={p} value={p}>{meta.name}</SelectItem>;
                  })}
                </SelectContent>
              </Select>
            </div>
          )}

          {selectedProvider && providerFields.map((f) => (
            <div key={f.field} className="space-y-1.5">
              <Label htmlFor={f.field}>
                {f.label}
                {f.required && <span className="text-destructive ml-0.5">*</span>}
              </Label>
              <Input
                id={f.field}
                type={f.isSecret ? "password" : "text"}
                placeholder={isEditing ? "Leave blank to keep current value" : f.placeholder}
                value={fields[f.field] ?? ""}
                onChange={(e) => setFields((prev) => ({ ...prev, [f.field]: e.target.value }))}
                autoComplete="off"
              />
            </div>
          ))}

          {selectedProvider && (
            <div className="flex items-center justify-between rounded-md border px-4 py-3">
              <div className="space-y-0.5">
                <Label htmlFor="is_default" className="flex items-center gap-1.5 cursor-pointer">
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                  Set as default provider
                </Label>
                <p className="text-xs text-muted-foreground">Used when no provider is specified in an upload request.</p>
              </div>
              <Switch
                id="is_default"
                checked={isDefault}
                onCheckedChange={setIsDefault}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isPending || !selectedProvider}>
            {isPending ? "Saving…" : isEditing ? "Save Changes" : "Add Provider"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface SheetDialogProps {
  open: boolean;
  onClose: () => void;
  existing: SheetEndpoint | null;
  onSave: (data: SheetEndpointCreate | Partial<SheetEndpoint>) => void;
  isPending: boolean;
}

function SheetDialog({ open, onClose, existing, onSave, isPending }: SheetDialogProps) {
  const [name, setName] = useState("");
  const [sheetUrl, setSheetUrl] = useState("");
  const [tabName, setTabName] = useState("");
  const [isPublicSheet, setIsPublicSheet] = useState(false);
  const [allowGet, setAllowGet] = useState(true);
  const [allowPost, setAllowPost] = useState(false);
  const [allowPut, setAllowPut] = useState(false);
  const [allowDelete, setAllowDelete] = useState(false);
  const [readRequiresKey, setReadRequiresKey] = useState(false);

  useEffect(() => {
    if (open) {
      setName(existing?.name ?? "");
      setSheetUrl("");
      setTabName(existing?.tab_name ?? "");
      setIsPublicSheet(existing?.is_public_sheet ?? false);
      setAllowGet(existing?.allow_get ?? true);
      setAllowPost(existing?.allow_post ?? false);
      setAllowPut(existing?.allow_put ?? false);
      setAllowDelete(existing?.allow_delete ?? false);
      setReadRequiresKey(existing?.read_requires_key ?? false);
    }
  }, [open, existing]);

  const handleSubmit = () => {
    if (!name.trim() || !tabName.trim()) {
      toast.error("Name and tab name are required");
      return;
    }
    if (existing) {
      onSave({
        name: name.trim(),
        tab_name: tabName.trim(),
        is_public_sheet: isPublicSheet,
        allow_get: allowGet,
        allow_post: allowPost,
        allow_put: allowPut,
        allow_delete: allowDelete,
        read_requires_key: readRequiresKey,
        is_active: existing.is_active,
      });
      return;
    }
    if (!sheetUrl.trim()) {
      toast.error("Google Sheets URL is required");
      return;
    }
    onSave({
      name: name.trim(),
      sheet_url: sheetUrl.trim(),
      tab_name: tabName.trim(),
      is_public_sheet: isPublicSheet,
      allow_get: allowGet,
      allow_post: allowPost,
      allow_put: allowPut,
      allow_delete: allowDelete,
      read_requires_key: readRequiresKey,
    });
  };

  const permissions = [
    { label: "Allow GET", description: "Read rows", checked: allowGet, set: setAllowGet },
    { label: "Allow POST", description: "Append rows", checked: allowPost, set: setAllowPost },
    { label: "Allow PUT", description: "Update rows", checked: allowPut, set: setAllowPut },
    { label: "Allow DELETE", description: "Delete rows", checked: allowDelete, set: setAllowDelete },
  ];

  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) onClose(); }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <DialogHeader>
          <DialogTitle>{existing ? "Edit Sheet Endpoint" : "Add Sheet Endpoint"}</DialogTitle>
          <DialogDescription>
            Expose a tab in a Google Sheet through FileForge&apos;s REST API.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="sheet-name">Endpoint name</Label>
            <Input id="sheet-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Team directory" />
          </div>
          {!existing && (
            <div className="space-y-1.5">
              <Label htmlFor="sheet-url">Google Sheets URL</Label>
              <Input id="sheet-url" value={sheetUrl} onChange={(event) => setSheetUrl(event.target.value)} placeholder="https://docs.google.com/spreadsheets/d/..." />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="sheet-tab">Tab name</Label>
            <Input id="sheet-tab" value={tabName} onChange={(event) => setTabName(event.target.value)} placeholder="Sheet1" />
          </div>

          <div className="space-y-2 rounded-md border p-3">
            {[
              { label: "Public sheet", description: "Use Google CSV export for anonymous reads", checked: isPublicSheet, set: setIsPublicSheet },
              { label: "Require API key for reads", description: "Requires Authorization: Bearer ffk_...", checked: readRequiresKey, set: setReadRequiresKey },
              ...permissions,
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4 py-1">
                <div>
                  <Label className="text-sm">{item.label}</Label>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
                <Switch checked={item.checked} onCheckedChange={item.set} />
              </div>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Saving…" : existing ? "Save Changes" : "Create Endpoint"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function AppSettings() {
  const [, params] = useRoute("/apps/:id/settings");
  const [, setLocation] = useLocation();
  const appId = params?.id || "";
  const {
    app,
    isLoadingApp,
    providers,
    isLoadingProviders,
    sheets,
    isLoadingSheets,
    serviceAccount,
    isLoadingServiceAccount,
    updateApp,
    deleteApp,
    upsertProvider,
    deleteProvider,
    createSheet,
    updateSheet,
    deleteSheet,
  } = useAppDetail(appId);
  const { data: providerRegistry } = useProviders();
  const registryProviderIds = providerRegistry?.providers
    .map((provider) => provider.name)
    .filter((provider) => Boolean(PROVIDER_FIELDS[provider]));
  const availableProviderIds = registryProviderIds?.length
    ? registryProviderIds
    : AVAILABLE_PROVIDERS;
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const [providerDialogOpen, setProviderDialogOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<AppProvider | null>(null);
  const [sheetDialogOpen, setSheetDialogOpen] = useState(false);
  const [editingSheet, setEditingSheet] = useState<SheetEndpoint | null>(null);

  const form = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: { name: "", description: "", is_active: true },
  });

  useEffect(() => {
    if (app) {
      form.reset({
        name: app.name,
        description: app.description || "",
        is_active: app.is_active,
      });
    }
  }, [app, form]);

  const onSubmit = (data: Record<string, string | boolean>) => {
    updateApp.mutate(data as SettingsFormValues, {
      onSuccess: () => { toast.success("Settings updated"); },
      onError: (error) => {
        if (error instanceof ApiError) {
          if (error.data?.detail) {
            toast.error(error.data.detail);
          } else {
            Object.entries(error.data).forEach(([key, messages]) => {
              if (Array.isArray(messages)) {
                form.setError(key as keyof SettingsFormValues, { message: messages[0] });
              }
            });
          }
        } else {
          toast.error("Failed to update settings");
        }
      },
    });
  };

  const handleDelete = () => {
    deleteApp.mutate(undefined, {
      onSuccess: () => { toast.success("App deleted"); setLocation("/apps"); },
      onError: () => { toast.error("Failed to delete app"); },
    });
  };

  const handleSaveProvider = (
    provider: string,
    credentials: Record<string, string>,
    isDefault: boolean,
    isExisting: boolean
  ) => {
    upsertProvider.mutate(
      { provider, data: { provider, credentials, is_default: isDefault }, isExisting },
      {
        onSuccess: () => {
          toast.success(isExisting ? "Provider updated" : "Provider added");
          setProviderDialogOpen(false);
          setEditingProvider(null);
        },
        onError: () => { toast.error("Failed to save provider credentials"); },
      }
    );
  };

  const handleDeleteProvider = (providerId: string) => {
    deleteProvider.mutate(providerId, {
      onSuccess: () => { toast.success("Provider removed"); },
      onError: () => { toast.error("Failed to remove provider"); },
    });
  };

  const openAddDialog = () => {
    setEditingProvider(null);
    setProviderDialogOpen(true);
  };

  const openEditDialog = (p: AppProvider) => {
    setEditingProvider(p);
    setProviderDialogOpen(true);
  };

  const openAddSheet = () => {
    setEditingSheet(null);
    setSheetDialogOpen(true);
  };

  const openEditSheet = (sheet: SheetEndpoint) => {
    setEditingSheet(sheet);
    setSheetDialogOpen(true);
  };

  const handleSaveSheet = (data: SheetEndpointCreate | Partial<SheetEndpoint>) => {
    if (editingSheet) {
      updateSheet.mutate(
        { sheetId: editingSheet.id, data },
        {
          onSuccess: () => {
            toast.success("Sheet endpoint updated");
            setSheetDialogOpen(false);
            setEditingSheet(null);
          },
          onError: (error) => {
            toast.error(error instanceof ApiError && error.data?.detail ? error.data.detail : "Failed to update sheet endpoint");
          },
        }
      );
      return;
    }
    createSheet.mutate(data as SheetEndpointCreate, {
      onSuccess: () => {
        toast.success("Sheet endpoint created");
        setSheetDialogOpen(false);
      },
      onError: (error) => {
        toast.error(error instanceof ApiError && error.data?.detail ? error.data.detail : "Failed to create sheet endpoint");
      },
    });
  };

  const handleDeleteSheet = (sheetId: number) => {
    deleteSheet.mutate(sheetId, {
      onSuccess: () => toast.success("Sheet endpoint deleted"),
      onError: () => toast.error("Failed to delete sheet endpoint"),
    });
  };

  if (isLoadingApp) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!app) return <div>App not found</div>;

  const configuredProviderIds = providers?.map((p) => p.provider) ?? [];
  const allProvidersConfigured = availableProviderIds.every((p) => configuredProviderIds.includes(p));

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Link href={`/apps/${app.id}`}>
          <Button variant="ghost" size="icon" className="shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">{app.name}</p>
        </div>
      </div>

      {/* General Settings */}
      <Card>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
            <CardDescription>Update your application&apos;s basic information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">App Name</Label>
              <Input id="name" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" className="resize-none" {...form.register("description")} />
              {form.formState.errors.description && (
                <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
              )}
            </div>
            <div className="flex items-center justify-between p-4 border rounded-md">
              <div className="space-y-0.5">
                <Label htmlFor="is_active" className="text-base">Active Status</Label>
                <p className="text-sm text-muted-foreground">
                  If disabled, all API requests for this app will be rejected.
                </p>
              </div>
              <Switch
                id="is_active"
                checked={form.watch("is_active")}
                onCheckedChange={(val) => form.setValue("is_active", val, { shouldDirty: true })}
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-end border-t pt-4 bg-muted/20">
            <Button type="submit" disabled={!form.formState.isDirty || updateApp.isPending}>
              {updateApp.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Provider Credentials */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Provider Credentials</CardTitle>
            <CardDescription>
              Storage backends this app can upload files to. Secrets are masked after saving.
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={openAddDialog}
            disabled={allProvidersConfigured}
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add Provider
          </Button>
        </CardHeader>
        <CardContent>
          {isLoadingProviders ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : providers && providers.length > 0 ? (
            <div className="space-y-3">
              {providers.map((p) => {
                const meta = PROVIDER_META[p.provider] ?? { name: p.provider, icon: Database, iconColor: "text-muted-foreground" };
                const Icon = meta.icon;
                const credentialFields = PROVIDER_FIELDS[p.provider] ?? [];
                return (
                  <div key={p.provider} className="border rounded-lg overflow-hidden">
                    <div className="flex items-center justify-between gap-3 px-4 py-3 bg-muted/20">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                          <Icon className={`h-4 w-4 ${meta.iconColor}`} />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{meta.name}</span>
                          {p.is_default && (
                            <Badge variant="secondary" className="text-xs gap-1">
                              <Star className="h-2.5 w-2.5 text-amber-500" />
                              Default
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => openEditDialog(p)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              disabled={deleteProvider.isPending}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Remove {meta.name}?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will delete the stored credentials. Any upload requests targeting this provider will fail until credentials are re-added.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteProvider(p.provider)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Remove
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                    {credentialFields.length > 0 && (
                      <div className="divide-y divide-border/40">
                        {credentialFields.map((f) => (
                          <div key={f.field} className="flex items-center gap-3 px-4 py-2.5 text-xs">
                            <code className="font-mono bg-muted rounded px-1.5 py-0.5 shrink-0 text-muted-foreground">
                              {f.field}
                            </code>
                            <span className="font-mono text-muted-foreground truncate">
                              {p.credentials?.[f.field] ?? (f.required ? "—" : "not set")}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 border border-dashed rounded-md bg-muted/20">
              <Database className="mx-auto h-8 w-8 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground text-sm">No providers configured yet.</p>
              <p className="text-xs text-muted-foreground mt-1">Add a provider to enable file uploads for this app.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Google Sheets */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TableProperties className="h-5 w-5 text-green-600" />
              Google Sheets
            </CardTitle>
            <CardDescription>
              Expose Google Sheet tabs through REST endpoints.
            </CardDescription>
          </div>
          <Button size="sm" variant="outline" onClick={openAddSheet}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Sheet
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isLoadingServiceAccount && serviceAccount && (
            <div className="rounded-md border bg-muted/20 px-4 py-3">
              <p className="text-xs font-medium text-muted-foreground">Google service account</p>
              <div className="mt-1 flex items-center gap-2">
                <code className="min-w-0 flex-1 break-all text-xs">{serviceAccount}</code>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  aria-label="Copy service account email"
                  title="Copy service account email"
                  onClick={() => {
                    navigator.clipboard.writeText(serviceAccount);
                    toast.success("Service account email copied");
                  }}
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Share private sheets with this account as Viewer for reads or Editor for writes.
              </p>
            </div>
          )}

          {isLoadingSheets ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : sheets && sheets.length > 0 ? (
            <div className="space-y-3">
              {sheets.map((sheet) => (
                <div key={sheet.id} className="border rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between gap-3 px-4 py-3 bg-muted/20">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm truncate">{sheet.name}</span>
                        <Badge variant={sheet.is_active ? "secondary" : "outline"} className="text-xs">
                          {sheet.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">Tab: {sheet.tab_name}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground"
                        onClick={() => openEditSheet(sheet)}
                        title="Edit sheet endpoint"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            disabled={deleteSheet.isPending}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete {sheet.name}?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This removes the sheet endpoint and its API route.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteSheet(sheet.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  <div className="divide-y divide-border/40">
                    <div className="flex items-center gap-2 px-4 py-2.5">
                      <code className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{sheet.endpoint_url}</code>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0"
                        onClick={() => {
                          navigator.clipboard.writeText(sheet.endpoint_url);
                          toast.success("Endpoint copied");
                        }}
                        title="Copy endpoint"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      <a href={sheet.endpoint_url} target="_blank" rel="noreferrer" title="Open endpoint">
                        <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                    </div>
                    <div className="flex flex-wrap gap-2 px-4 py-2.5">
                      {sheet.is_public_sheet && <Badge variant="outline" className="text-xs">Public reads</Badge>}
                      {sheet.read_requires_key && <Badge variant="outline" className="text-xs">Keyed reads</Badge>}
                      {sheet.allow_get && <Badge variant="outline" className="text-xs">GET</Badge>}
                      {sheet.allow_post && <Badge variant="outline" className="text-xs">POST</Badge>}
                      {sheet.allow_put && <Badge variant="outline" className="text-xs">PUT</Badge>}
                      {sheet.allow_delete && <Badge variant="outline" className="text-xs">DELETE</Badge>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 border border-dashed rounded-md bg-muted/20">
              <TableProperties className="mx-auto h-8 w-8 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground text-sm">No sheet endpoints configured yet.</p>
              <p className="text-xs text-muted-foreground mt-1">Add a Google Sheet URL and tab name to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/50 bg-destructive/5">
        <CardHeader>
          <CardTitle className="text-destructive flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Danger Zone
          </CardTitle>
          <CardDescription>
            Permanently delete this application and revoke all of its API keys.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-sm">
            Once you delete an app, there is no going back. Please be certain.
          </div>
        </CardContent>
        <CardFooter className="border-t border-destructive/20 pt-4 mt-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={deleteApp.isPending}>Delete Application</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the{" "}
                  <span className="font-bold text-foreground mx-1">{app.name}</span>
                  app and immediately revoke all associated API keys.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="my-4 space-y-2">
                <Label htmlFor="confirmName">
                  Please type <span className="font-mono font-bold bg-muted px-1 rounded">{app.name}</span> to confirm.
                </Label>
                <Input
                  id="confirmName"
                  value={deleteConfirmName}
                  onChange={(e) => setDeleteConfirmName(e.target.value)}
                  autoComplete="off"
                />
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setDeleteConfirmName("")}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  disabled={deleteConfirmName !== app.name}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Confirm Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter>
      </Card>

      {/* Sheet endpoint dialog */}
      <SheetDialog
        open={sheetDialogOpen}
        onClose={() => { setSheetDialogOpen(false); setEditingSheet(null); }}
        existing={editingSheet}
        onSave={handleSaveSheet}
        isPending={createSheet.isPending || updateSheet.isPending}
      />

      {/* Provider credential dialog */}
      <ProviderDialog
        open={providerDialogOpen}
        onClose={() => { setProviderDialogOpen(false); setEditingProvider(null); }}
        existing={editingProvider}
        configuredProviders={configuredProviderIds}
        availableProviders={availableProviderIds}
        onSave={handleSaveProvider}
        isPending={upsertProvider.isPending}
      />
    </div>
  );
}
