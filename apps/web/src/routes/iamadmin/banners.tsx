import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, ImageIcon, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { client } from "@/utils/orpc";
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
  const [position, setPosition] = useState<string>("hero");
  const [displayOrder, setDisplayOrder] = useState(0);

  const { data: banners, isLoading } = useQuery({
    queryKey: ["admin-banners"],
    queryFn: () => client.admin.getAdminBanners(),
  });

  const createMutation = useMutation({
    mutationFn: (data: {
      title: string;
      subtitle?: string;
      imageUrl: string;
      linkUrl?: string;
      linkText?: string;
      position: "hero" | "side_top" | "side_bottom";
      displayOrder?: number;
    }) => client.admin.createBanner(data),
    onSuccess: () => {
      toast.success("Banner created");
      void queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      resetForm();
      setDialogOpen(false);
    },
    onError: (err: Error) => toast.error(err.message),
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
    }) => client.admin.updateBanner(data),
    onSuccess: () => {
      toast.success("Banner updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      resetForm();
      setDialogOpen(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (bannerId: string) => client.admin.deleteBanner({ bannerId }),
    onSuccess: () => {
      toast.success("Banner deleted");
      void queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
    },
    onError: (err: Error) => toast.error(err.message),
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
    onError: (err: Error) => toast.error(err.message),
  });

  function resetForm() {
    setTitle("");
    setSubtitle("");
    setImageUrl("");
    setLinkUrl("");
    setLinkText("");
    setPosition("hero");
    setDisplayOrder(0);
    setEditing(null);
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
  }) {
    setEditing(b);
    setTitle(b.title);
    setSubtitle(b.subtitle || "");
    setImageUrl(b.imageUrl);
    setLinkUrl(b.linkUrl || "");
    setLinkText(b.linkText || "");
    setPosition(b.position);
    setDisplayOrder(b.displayOrder);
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
        position: position as "hero" | "side_top" | "side_bottom",
        displayOrder,
      });
    } else {
      createMutation.mutate({
        title,
        subtitle: subtitle || undefined,
        imageUrl,
        linkUrl: linkUrl || undefined,
        linkText: linkText || undefined,
        position: position as "hero" | "side_top" | "side_bottom",
        displayOrder,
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
                  <Skeleton key={i} className="h-24 w-full rounded-lg" />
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
                          (e.target as HTMLImageElement).style.display = "none";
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
            <div className="space-y-4">
              <div>
                <Label>Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Banner title"
                />
              </div>
              <div>
                <Label>Subtitle (optional)</Label>
                <Input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Banner subtitle"
                />
              </div>
              <div>
                <Label>Image URL</Label>
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Link URL (optional)</Label>
                  <Input
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="/products/all"
                  />
                </div>
                <div>
                  <Label>Link Text (optional)</Label>
                  <Input
                    value={linkText}
                    onChange={(e) => setLinkText(e.target.value)}
                    placeholder="Shop Now"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Position</Label>
                  <Select
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                  >
                    <option value="hero">Hero</option>
                    <option value="side_top">Side Top</option>
                    <option value="side_bottom">Side Bottom</option>
                  </Select>
                </div>
                <div>
                  <Label>Display Order</Label>
                  <Input
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  />
                </div>
              </div>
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
