import { z } from "zod";
import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  ImageIcon,
  Eye,
  EyeOff,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

import { client } from "@/utils/orpc";
import { getErrorMessage } from "@/utils/error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/iamadmin/banners")({
  component: BannersPage,
});

const positionSchema = z.enum(["hero", "side_top", "side_bottom"]);

/** The value a date input expects, in the admin's local time. */
function toDateInput(date?: Date | null) {
  return date ? format(date, "yyyy-MM-dd") : "";
}

/** A banner runs from the start of its first day to the end of its last day. */
function toBannerDates(startDate: string, endDate: string) {
  return {
    startsAt: startDate ? new Date(`${startDate}T00:00:00`) : null,
    endsAt: endDate ? new Date(`${endDate}T23:59:59`) : null,
  };
}

function BannersPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<{
    id: string;
    title: string;
    subtitle?: string | null;
    imageUrl: string;
    linkUrl?: string | null;
    linkText?: string | null;
    position: string;
    displayOrder: number;
  } | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [position, setPosition] = useState(positionSchema.parse("hero"));
  const [displayOrder, setDisplayOrder] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: banners, isLoading } = useQuery({
    queryKey: ["admin-banners"],
    queryFn: () => client.admin.getAdminBanners(),
  });

  const uploadBannerMutation = useMutation({
    mutationFn: (data: {
      base64: string;
      fileName: string;
      contentType: string;
    }) => client.admin.uploadBannerImage(data),
    onSuccess: (data: { url: string }) => {
      setImageUrl(data.url);
      setIsUploading(false);
      toast.success("Image uploaded successfully");
    },
    onError: (err: Error) => {
      setIsUploading(false);
      toast.error(getErrorMessage(err, "uploading banner image"));
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be less than 10MB");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== "string") return;
      setImagePreview(dataUrl);
      uploadBannerMutation.mutate({
        base64: dataUrl,
        fileName: file.name,
        contentType: file.type,
      });
    };
    reader.onerror = () => {
      toast.error("Failed to read file");
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const createMutation = useMutation({
    mutationFn: (data: {
      title: string;
      subtitle?: string;
      imageUrl: string;
      linkUrl?: string;
      linkText?: string;
      position: "hero" | "side_top" | "side_bottom";
      displayOrder?: number;
      startsAt: Date | null;
      endsAt: Date | null;
    }) => client.admin.createBanner(data),
    onSuccess: () => {
      toast.success("Banner created");
      void queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      resetForm();
      setDialogOpen(false);
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "creating banner")),
  });

  const updateMutation = useMutation({
    mutationFn: (data: {
      bannerId: string;
      title?: string;
      subtitle?: string;
      imageUrl?: string;
      linkUrl?: string;
      linkText?: string;
      position?: "hero" | "side_top" | "side_bottom";
      displayOrder?: number;
      isActive?: boolean;
      startsAt: Date | null;
      endsAt: Date | null;
    }) => client.admin.updateBanner(data),
    onSuccess: () => {
      toast.success("Banner updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      resetForm();
      setDialogOpen(false);
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "updating banner")),
  });

  const deleteMutation = useMutation({
    mutationFn: (bannerId: string) => client.admin.deleteBanner({ bannerId }),
    onSuccess: () => {
      toast.success("Banner deleted");
      void queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "deleting banner")),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: (b: { id: string; isActive: boolean }) =>
      client.admin.updateBanner({
        bannerId: b.id,
        isActive: !b.isActive,
      }),
    onSuccess: () => {
      toast.success("Banner visibility updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "toggling banner status")),
  });

  function resetForm() {
    setTitle("");
    setSubtitle("");
    setImageUrl("");
    setLinkUrl("");
    setLinkText("");
    setPosition("hero");
    setDisplayOrder(0);
    setStartDate("");
    setEndDate("");
    setEditing(null);
    setImagePreview(null);
    setIsUploading(false);
  }

  function openCreate() {
    resetForm();
    setDialogOpen(true);
  }

  function openEdit(b: {
    id: string;
    title: string;
    subtitle?: string | null;
    imageUrl: string;
    linkUrl?: string | null;
    linkText?: string | null;
    position: string;
    displayOrder: number;
    startsAt?: Date | null;
    endsAt?: Date | null;
  }) {
    setEditing(b);
    setTitle(b.title);
    setSubtitle(b.subtitle || "");
    setImageUrl(b.imageUrl);
    setLinkUrl(b.linkUrl || "");
    setLinkText(b.linkText || "");
    setPosition(positionSchema.parse(b.position));
    setDisplayOrder(b.displayOrder);
    setStartDate(toDateInput(b.startsAt));
    setEndDate(toDateInput(b.endsAt));
    setDialogOpen(true);
  }

  function handleSave() {
    if (editing) {
      updateMutation.mutate({
        bannerId: editing.id,
        title,
        subtitle: subtitle || undefined,
        imageUrl,
        linkUrl: linkUrl || undefined,
        linkText: linkText || undefined,
        position,
        displayOrder,
        ...toBannerDates(startDate, endDate),
      });
    } else {
      createMutation.mutate({
        title,
        subtitle: subtitle || undefined,
        imageUrl,
        linkUrl: linkUrl || undefined,
        linkText: linkText || undefined,
        position,
        displayOrder,
        ...toBannerDates(startDate, endDate),
      });
    }
  }

  const positionLabel = (p: string) => {
    switch (p) {
      case "hero":
        return "Hero";
      case "side_top":
        return "Side Top";
      case "side_bottom":
        return "Side Bottom";
      default:
        return p;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 sm:p-6 max-w-5xl mx-auto">
        <div className="mb-6 rounded-xl border border-border bg-card/50 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1">
                Banner Management
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage homepage promotional banners
              </p>
            </div>
            <Button onClick={openCreate} className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-1" />
              Add Banner
            </Button>
          </div>
        </div>

        <Card className="border-border shadow-sm">
          <CardHeader className="border-b border-border bg-muted/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-lg">Banners</CardTitle>
              </div>
              <Badge variant="secondary" className="text-xs">
                {banners?.length || 0} total
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="border border-border rounded-lg p-4 flex gap-4 items-center"
                  >
                    <Skeleton className="h-16 w-24 rounded flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-5 w-36" />
                        <Skeleton className="h-5 w-16 rounded-full" />
                      </div>
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <div className="flex gap-1">
                      <Skeleton className="h-8 w-8 rounded" />
                      <Skeleton className="h-8 w-8 rounded" />
                      <Skeleton className="h-8 w-8 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : banners && banners.length > 0 ? (
              <div className="space-y-3">
                {banners.map(
                  (b: {
                    id: string;
                    title: string;
                    subtitle?: string | null;
                    imageUrl: string;
                    linkUrl?: string | null;
                    position: string;
                    displayOrder: number;
                    isActive: boolean;
                    startsAt?: Date | null;
                    endsAt?: Date | null;
                  }) => (
                    <div
                      key={b.id}
                      className="border border-border rounded-lg p-3 sm:p-4 flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center hover:bg-muted/30 transition-colors"
                    >
                      <img
                        src={b.imageUrl}
                        alt={b.title}
                        className="h-20 w-full sm:h-16 sm:w-24 rounded object-cover bg-muted flex-shrink-0"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <div className="flex-1 min-w-0 w-full">
                        <div className="flex items-start flex-wrap gap-2 mb-1">
                          <span className="font-medium text-foreground">
                            {b.title}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {positionLabel(b.position)}
                          </Badge>
                          {b.endsAt && b.endsAt < new Date() && (
                            <Badge variant="destructive" className="text-xs">
                              Expired
                            </Badge>
                          )}
                          {!b.isActive && (
                            <Badge variant="destructive" className="text-xs">
                              Hidden
                            </Badge>
                          )}
                        </div>
                        {b.subtitle && (
                          <p className="text-sm text-muted-foreground truncate mb-1">
                            {b.subtitle}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Order: {b.displayOrder}
                          {b.linkUrl && (
                            <span className="hidden sm:inline">
                              {" "}
                              | Link: {b.linkUrl}
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 self-end sm:self-center">
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => toggleActiveMutation.mutate(b)}
                          title={b.isActive ? "Hide" : "Show"}
                        >
                          {b.isActive ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => openEdit(b)}
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => {
                            if (confirm("Delete this banner?")) {
                              deleteMutation.mutate(b.id);
                            }
                          }}
                          title="Delete"
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ),
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <ImageIcon className="h-12 w-12 mb-3 opacity-30" />
                <p className="text-sm">
                  No banners yet. Create one to get started.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Banner Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editing ? "Edit Banner" : "Create Banner"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 px-6 py-5">
              <div className="space-y-1.5">
                <Label>Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Banner title"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Subtitle (optional)</Label>
                <Input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Banner subtitle"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Banner Image</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="mt-1.5 space-y-2">
                  {(imagePreview || imageUrl) && (
                    <div className="relative rounded-lg overflow-hidden border border-border bg-muted">
                      <img
                        src={imagePreview || imageUrl}
                        alt="Banner preview"
                        className="w-full h-32 object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="gap-1.5"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {isUploading
                        ? "Uploading..."
                        : imageUrl
                          ? "Change Image"
                          : "Upload Image"}
                    </Button>
                    {imageUrl && (
                      <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                        Image uploaded
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Link URL (optional)</Label>
                  <Input
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="/products/all"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Link Text (optional)</Label>
                  <Input
                    value={linkText}
                    onChange={(e) => setLinkText(e.target.value)}
                    placeholder="Shop Now"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Position</Label>
                  <Select
                    value={position}
                    onChange={(e) =>
                      setPosition(positionSchema.parse(e.target.value))
                    }
                  >
                    <option value="hero">Hero</option>
                    <option value="side_top">Side Top</option>
                    <option value="side_bottom">Side Bottom</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Display Order</Label>
                  <Input
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="banner-start">Start date (optional)</Label>
                  <Input
                    id="banner-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="banner-end">End date (optional)</Label>
                  <Input
                    id="banner-end"
                    type="date"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Leave the end date empty to show the banner until you hide it.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={
                  !title ||
                  !imageUrl ||
                  createMutation.isPending ||
                  updateMutation.isPending
                }
              >
                {editing ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
