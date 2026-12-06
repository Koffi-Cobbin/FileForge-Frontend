import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import type { AppProvider, SheetEndpoint, SheetEndpointCreate } from "@/lib/types";
import { Star } from "lucide-react";

interface CredentialField {
  field: string;
  label: string;
  placeholder: string;
  required: boolean;
  isSecret?: boolean;
}

const PROVIDER_FIELDS: Record<string, CredentialField[]> = {
  cloudinary: [
    { field: "cloud_name", label: "Cloud Name", placeholder: "my-cloud", required: true },
    { field: "api_key", label: "API Key", placeholder: "123456789", required: true, isSecret: true },
    { field: "api_secret", label: "API Secret", placeholder: "my-secret", required: true, isSecret: true },
  ],
  google_drive: [
    { field: "oauth2_client_id", label: "OAuth2 Client ID", placeholder: "client-id.apps.googleusercontent.com", required: true },
    { field: "oauth2_client_secret", label: "OAuth2 Client Secret", placeholder: "client-secret", required: true, isSecret: true },
    { field: "oauth2_refresh_token", label: "OAuth2 Refresh Token", placeholder: "refresh-token", required: true, isSecret: true },
    { field: "folder_id", label: "Folder ID", placeholder: "Abc123 (optional)", required: false },
  ],
};

const PROVIDER_NAMES: Record<string, string> = {
  cloudinary: "Cloudinary",
  google_drive: "Google Drive",
};

export interface ProviderDialogProps {
  open: boolean;
  onClose: () => void;
  existing: AppProvider | null;
  configuredProviders: string[];
  onSave: (provider: string, credentials: Record<string, string>, isDefault: boolean, isExisting: boolean) => void;
  isPending: boolean;
}

export function ProviderDialog({ open, onClose, existing, configuredProviders, onSave, isPending }: ProviderDialogProps) {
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
  const availableToAdd = Object.keys(PROVIDER_FIELDS).filter(
    (provider) => !configuredProviders.includes(provider) || provider === existing?.provider
  );

  const handleSubmit = () => {
    const credentials: Record<string, string> = {};
    for (const field of providerFields) {
      const value = fields[field.field] ?? "";
      if (isEditing) {
        if (value && value !== "***") credentials[field.field] = value;
      } else {
        if (field.required && !value) {
          toast.error(`${field.label} is required`);
          return;
        }
        if (value) credentials[field.field] = value;
      }
    }
    onSave(selectedProvider, credentials, isDefault, isEditing);
  };

  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) onClose(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? `Edit ${PROVIDER_NAMES[selectedProvider] ?? selectedProvider}` : "Add Provider"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update credentials. Leave a field blank to keep its current value." : "Configure credentials for a storage backend."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {!isEditing && (
            <div className="space-y-2">
              <Label>Provider</Label>
              <Select value={selectedProvider} onValueChange={(value) => { setSelectedProvider(value); setFields({}); }}>
                <SelectTrigger><SelectValue placeholder="Select a provider" /></SelectTrigger>
                <SelectContent>
                  {availableToAdd.map((provider) => (
                    <SelectItem key={provider} value={provider}>{PROVIDER_NAMES[provider] ?? provider}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {selectedProvider && providerFields.map((field) => (
            <div key={field.field} className="space-y-1.5">
              <Label htmlFor={`provider-${field.field}`}>
                {field.label}{field.required && <span className="ml-0.5 text-destructive">*</span>}
              </Label>
              <Input
                id={`provider-${field.field}`}
                type={field.isSecret ? "password" : "text"}
                placeholder={isEditing ? "Leave blank to keep current value" : field.placeholder}
                value={fields[field.field] ?? ""}
                onChange={(event) => setFields((current) => ({ ...current, [field.field]: event.target.value }))}
                autoComplete="off"
              />
            </div>
          ))}
          {selectedProvider && (
            <div className="flex items-center justify-between rounded-md border px-4 py-3">
              <div className="space-y-0.5">
                <Label className="flex cursor-pointer items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                  Set as default provider
                </Label>
                <p className="text-xs text-muted-foreground">Used when no provider is specified in an upload request.</p>
              </div>
              <Switch checked={isDefault} onCheckedChange={setIsDefault} />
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

export interface SheetDialogProps {
  open: boolean;
  onClose: () => void;
  existing: SheetEndpoint | null;
  onSave: (data: SheetEndpointCreate | Partial<SheetEndpoint>) => void;
  isPending: boolean;
}

export function SheetDialog({ open, onClose, existing, onSave, isPending }: SheetDialogProps) {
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
    { label: "Public sheet", description: "Use Google CSV export for anonymous reads", checked: isPublicSheet, set: setIsPublicSheet },
    { label: "Require API key for reads", description: "Requires Authorization: Bearer ffk_...", checked: readRequiresKey, set: setReadRequiresKey },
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
          <DialogDescription>Expose a tab in a Google Sheet through FileForge&apos;s REST API.</DialogDescription>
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
            {permissions.map((item) => (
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
