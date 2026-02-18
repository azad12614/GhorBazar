import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, Plus, Settings } from "lucide-react";
import { toast } from "sonner";

import { client } from "@/utils/orpc";
import { getErrorMessage } from "@/utils/error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/iamadmin/settings")({
  component: SettingsPage,
});

const DEFAULT_SETTINGS = [
  {
    key: "commission_rate",
    description: "Platform commission percentage on each order",
    defaultValue: "5",
  },
  {
    key: "min_order_amount",
    description: "Minimum order amount in BDT",
    defaultValue: "100",
  },
  {
    key: "free_delivery_threshold",
    description: "Free delivery for orders above this amount (BDT)",
    defaultValue: "5000",
  },
  {
    key: "delivery_fee",
    description: "Standard delivery fee in BDT",
    defaultValue: "100",
  },
  {
    key: "announcement_text",
    description:
      "Announcement banner text shown on homepage (leave empty to hide)",
    defaultValue: "",
  },
  {
    key: "support_email",
    description: "Support email address",
    defaultValue: "support@ghorbazar.com",
  },
  {
    key: "support_phone",
    description: "Support phone number",
    defaultValue: "",
  },
];

function SettingsPage() {
  const queryClient = useQueryClient();
  const [editingValues, setEditingValues] = useState<Record<string, string>>(
    {},
  );
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const { data: settings, isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: () => client.admin.getPlatformSettings(),
  });

  const upsertMutation = useMutation({
    mutationFn: (params: {
      key: string;
      value: string;
      description?: string;
    }) => client.admin.upsertPlatformSetting(params),
    onSuccess: (_, vars) => {
      toast.success(`Setting "${vars.key}" saved`);
      void queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
      setEditingValues((prev) => {
        const next = { ...prev };
        delete next[vars.key];
        return next;
      });
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "updating settings")),
  });

  function getSettingValue(key: string) {
    if (editingValues[key] !== undefined) return editingValues[key];
    const setting = settings?.find(
      (s: { key: string; value: string }) => s.key === key,
    );
    if (setting) return setting.value;
    return DEFAULT_SETTINGS.find((d) => d.key === key)?.defaultValue || "";
  }

  function handleValueChange(key: string, value: string) {
    setEditingValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSave(key: string, description?: string) {
    upsertMutation.mutate({
      key,
      value: getSettingValue(key),
      description,
    });
  }

  function handleAddCustom() {
    if (!newKey || !newValue) return;
    upsertMutation.mutate({
      key: newKey,
      value: newValue,
      description: newDescription || undefined,
    });
    setAddDialogOpen(false);
    setNewKey("");
    setNewValue("");
    setNewDescription("");
  }

  // Get custom settings (those not in DEFAULT_SETTINGS)
  const defaultKeys = new Set(DEFAULT_SETTINGS.map((d) => d.key));
  const customSettings =
    settings?.filter((s: { key: string }) => !defaultKeys.has(s.key)) || [];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-1">Platform Settings</h1>
          <p className="text-muted-foreground">
            Configure platform-wide settings
          </p>
        </div>
        <Button variant="outline" onClick={() => setAddDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-1" />
          Custom Setting
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Default Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Platform Configuration
              </CardTitle>
              <CardDescription>Core platform settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {DEFAULT_SETTINGS.map((setting) => {
                const hasUnsaved = editingValues[setting.key] !== undefined;
                return (
                  <div key={setting.key} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="font-medium">
                        {setting.key
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (c) => c.toUpperCase())}
                      </Label>
                      {hasUnsaved && (
                        <Button
                          size="xs"
                          onClick={() =>
                            handleSave(
                              setting.key,
                              setting.description || undefined,
                            )
                          }
                          disabled={upsertMutation.isPending}
                        >
                          <Save className="h-3 w-3 mr-1" />
                          Save
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {setting.description}
                    </p>
                    {setting.key === "announcement_text" ? (
                      <Textarea
                        value={getSettingValue(setting.key)}
                        onChange={(e) =>
                          handleValueChange(setting.key, e.target.value)
                        }
                        rows={2}
                        placeholder="Enter announcement text..."
                      />
                    ) : (
                      <Input
                        value={getSettingValue(setting.key)}
                        onChange={(e) =>
                          handleValueChange(setting.key, e.target.value)
                        }
                        placeholder={setting.defaultValue}
                      />
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Custom Settings */}
          {customSettings.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Custom Settings</CardTitle>
                <CardDescription>Additional platform settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {customSettings.map(
                  (setting: {
                    key: string;
                    value: string;
                    description?: string | null;
                  }) => {
                    const hasUnsaved = editingValues[setting.key] !== undefined;
                    return (
                      <div key={setting.key} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label className="font-medium font-mono text-sm">
                            {setting.key}
                          </Label>
                          {hasUnsaved && (
                            <Button
                              size="xs"
                              onClick={() =>
                                handleSave(
                                  setting.key,
                                  setting.description || undefined,
                                )
                              }
                              disabled={upsertMutation.isPending}
                            >
                              <Save className="h-3 w-3 mr-1" />
                              Save
                            </Button>
                          )}
                        </div>
                        {setting.description && (
                          <p className="text-xs text-muted-foreground">
                            {setting.description}
                          </p>
                        )}
                        <Input
                          value={getSettingValue(setting.key)}
                          onChange={(e) =>
                            handleValueChange(setting.key, e.target.value)
                          }
                        />
                      </div>
                    );
                  },
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Add Custom Setting Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Custom Setting</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Key</Label>
              <Input
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="setting_key"
              />
            </div>
            <div>
              <Label>Value</Label>
              <Input
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="Setting value"
              />
            </div>
            <div>
              <Label>Description (optional)</Label>
              <Input
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="What this setting controls"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAddCustom}
              disabled={!newKey || !newValue || upsertMutation.isPending}
            >
              Add Setting
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
