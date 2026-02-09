import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, ImageIcon, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { client } from "@/utils/orpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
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
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-1">Banner Management</h1>
          <p className="text-gray-500">Manage homepage promotional banners</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1" />
          Add Banner
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4" />
            Banners
          </CardTitle>
          <CardDescription>{banners?.length || 0} banners</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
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
                    className="border rounded-lg p-4 flex gap-4 items-center"
                  >
                    <img
                      src={b.imageUrl}
                      alt={b.title}
                      className="h-16 w-24 rounded object-cover bg-gray-100"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{b.title}</span>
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
                        <p className="text-sm text-gray-500 truncate">
                          {b.subtitle}
                        </p>
                      )}
                      <p className="text-xs text-gray-400">
                        Order: {b.displayOrder}
                        {b.linkUrl && ` | Link: ${b.linkUrl}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => toggleActiveMutation.mutate(b)}
                        title={b.isActive ? "Hide" : "Show"}
                      >
                        {b.isActive ? (
                          <Eye className="h-3 w-3" />
                        ) : (
                          <EyeOff className="h-3 w-3" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => openEdit(b)}
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => {
                          if (confirm("Delete this banner?")) {
                            deleteMutation.mutate(b.id);
                          }
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ),
              )}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">
              No banners yet. Create one to get started.
            </p>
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
  );
}
