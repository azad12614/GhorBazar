import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  FolderTree,
} from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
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

export const Route = createFileRoute("/iamadmin/categories")({
  component: CategoriesPage,
});

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function CategoriesPage() {
  const queryClient = useQueryClient();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(),
  );
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [subcategoryDialogOpen, setSubcategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<{
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    displayOrder: number;
  } | null>(null);
  const [editingSubcategory, setEditingSubcategory] = useState<{
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    displayOrder: number;
  } | null>(null);
  const [parentCategoryId, setParentCategoryId] = useState<string>("");

  // Form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState(0);

  const { data: categories, isLoading } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => client.admin.getAdminCategories(),
  });

  const createCategoryMutation = useMutation({
    mutationFn: (data: {
      name: string;
      slug: string;
      description?: string;
      displayOrder?: number;
    }) => client.admin.createCategory(data),
    onSuccess: () => {
      toast.success("Category created");
      void queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      void queryClient.invalidateQueries({
        predicate: (query) =>
          JSON.stringify(query.queryKey).includes("getCategories"),
      });
      resetForm();
      setCategoryDialogOpen(false);
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "creating category")),
  });

  const updateCategoryMutation = useMutation({
    mutationFn: (data: {
      categoryId: string;
      name?: string;
      slug?: string;
      description?: string;
      displayOrder?: number;
    }) => client.admin.updateCategory(data),
    onSuccess: () => {
      toast.success("Category updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      void queryClient.invalidateQueries({
        predicate: (query) =>
          JSON.stringify(query.queryKey).includes("getCategories"),
      });
      resetForm();
      setCategoryDialogOpen(false);
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "updating category")),
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (categoryId: string) =>
      client.admin.deleteCategory({ categoryId }),
    onSuccess: () => {
      toast.success("Category deleted");
      void queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      void queryClient.invalidateQueries({
        predicate: (query) =>
          JSON.stringify(query.queryKey).includes("getCategories"),
      });
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "deleting category")),
  });

  const createSubcategoryMutation = useMutation({
    mutationFn: (data: {
      categoryId: string;
      name: string;
      slug: string;
      description?: string;
      displayOrder?: number;
    }) => client.admin.createSubcategory(data),
    onSuccess: () => {
      toast.success("Subcategory created");
      void queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      void queryClient.invalidateQueries({
        predicate: (query) =>
          JSON.stringify(query.queryKey).includes("getCategories"),
      });
      resetForm();
      setSubcategoryDialogOpen(false);
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "creating subcategory")),
  });

  const updateSubcategoryMutation = useMutation({
    mutationFn: (data: {
      subcategoryId: string;
      name?: string;
      slug?: string;
      description?: string;
      displayOrder?: number;
    }) => client.admin.updateSubcategory(data),
    onSuccess: () => {
      toast.success("Subcategory updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      void queryClient.invalidateQueries({
        predicate: (query) =>
          JSON.stringify(query.queryKey).includes("getCategories"),
      });
      resetForm();
      setSubcategoryDialogOpen(false);
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "updating subcategory")),
  });

  const deleteSubcategoryMutation = useMutation({
    mutationFn: (subcategoryId: string) =>
      client.admin.deleteSubcategory({ subcategoryId }),
    onSuccess: () => {
      toast.success("Subcategory deleted");
      void queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      void queryClient.invalidateQueries({
        predicate: (query) =>
          JSON.stringify(query.queryKey).includes("getCategories"),
      });
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "deleting subcategory")),
  });

  function resetForm() {
    setName("");
    setSlug("");
    setDescription("");
    setDisplayOrder(0);
    setEditingCategory(null);
    setEditingSubcategory(null);
    setParentCategoryId("");
  }

  function openCreateCategory() {
    resetForm();
    setCategoryDialogOpen(true);
  }

  function openEditCategory(cat: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    displayOrder?: number;
  }) {
    setEditingCategory({ ...cat, displayOrder: cat.displayOrder ?? 0 });
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || "");
    setDisplayOrder(cat.displayOrder ?? 0);
    setCategoryDialogOpen(true);
  }

  function openCreateSubcategory(catId: string) {
    resetForm();
    setParentCategoryId(catId);
    setSubcategoryDialogOpen(true);
  }

  function openEditSubcategory(sub: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    displayOrder?: number;
  }) {
    setEditingSubcategory({ ...sub, displayOrder: sub.displayOrder ?? 0 });
    setName(sub.name);
    setSlug(sub.slug);
    setDescription(sub.description || "");
    setDisplayOrder(sub.displayOrder ?? 0);
    setSubcategoryDialogOpen(true);
  }

  function toggleCategory(catId: string) {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  }

  function handleSaveCategory() {
    if (editingCategory) {
      updateCategoryMutation.mutate({
        categoryId: editingCategory.id,
        name,
        slug,
        description: description || undefined,
        displayOrder,
      });
    } else {
      createCategoryMutation.mutate({
        name,
        slug,
        description: description || undefined,
        displayOrder,
      });
    }
  }

  function handleSaveSubcategory() {
    if (editingSubcategory) {
      updateSubcategoryMutation.mutate({
        subcategoryId: editingSubcategory.id,
        name,
        slug,
        description: description || undefined,
        displayOrder,
      });
    } else {
      createSubcategoryMutation.mutate({
        categoryId: parentCategoryId,
        name,
        slug,
        description: description || undefined,
        displayOrder,
      });
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-1">Category Management</h1>
          <p className="text-muted-foreground">
            Manage product categories and subcategories
          </p>
        </div>
        <Button onClick={openCreateCategory}>
          <Plus className="h-4 w-4 mr-1" />
          Add Category
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderTree className="h-4 w-4" />
            Categories
          </CardTitle>
          <CardDescription>
            {categories?.length || 0} categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-4 w-4" />
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-5 w-32" />
                          <Skeleton className="h-5 w-20 rounded-full" />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Skeleton className="h-7 w-7 rounded" />
                      <Skeleton className="h-7 w-7 rounded" />
                      <Skeleton className="h-7 w-7 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : categories && categories.length > 0 ? (
            <div className="space-y-2">
              {categories.map(
                (cat: {
                  id: string;
                  name: string;
                  slug: string;
                  productCount: number;
                  isActive: boolean;
                  subcategories?: {
                    id: string;
                    name: string;
                    slug: string;
                    isActive: boolean;
                  }[];
                }) => (
                  <div key={cat.id} className="border rounded-lg">
                    {/* Category Row */}
                    <div className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleCategory(cat.id)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {expandedCategories.has(cat.id) ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{cat.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {cat.productCount} products
                            </Badge>
                            {!cat.isActive && (
                              <Badge variant="destructive" className="text-xs">
                                Inactive
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => openCreateSubcategory(cat.id)}
                          title="Add subcategory"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => openEditCategory(cat)}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => {
                            if (
                              confirm(
                                "Delete this category? This cannot be undone.",
                              )
                            ) {
                              deleteCategoryMutation.mutate(cat.id);
                            }
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Subcategories */}
                    {expandedCategories.has(cat.id) &&
                      cat.subcategories &&
                      cat.subcategories.length > 0 && (
                        <div className="border-t bg-muted px-4 py-2">
                          {cat.subcategories.map(
                            (sub: {
                              id: string;
                              name: string;
                              slug: string;
                              isActive: boolean;
                            }) => (
                              <div
                                key={sub.id}
                                className="flex items-center justify-between py-2 pl-8"
                              >
                                <div>
                                  <span className="text-sm">{sub.name}</span>
                                  {!sub.isActive && (
                                    <Badge
                                      variant="destructive"
                                      className="text-xs ml-2"
                                    >
                                      Inactive
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex items-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    onClick={() => openEditSubcategory(sub)}
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    onClick={() => {
                                      if (confirm("Delete this subcategory?")) {
                                        deleteSubcategoryMutation.mutate(
                                          sub.id,
                                        );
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
                      )}
                  </div>
                ),
              )}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No categories yet. Create one to get started.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Category Dialog */}
      <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit Category" : "Create Category"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 px-6 py-5">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingCategory) setSlug(slugify(e.target.value));
                }}
                placeholder="Category name"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="category-slug"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Description (optional)</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description..."
                rows={2}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Display Order</Label>
              <Input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setDisplayOrder(val < 0 ? 0 : val);
                }}
              />
              {displayOrder < 0 && (
                <p className="text-xs text-destructive mt-1">
                  Display order cannot be negative
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCategoryDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveCategory}
              disabled={
                !name ||
                !slug ||
                displayOrder < 0 ||
                createCategoryMutation.isPending ||
                updateCategoryMutation.isPending
              }
            >
              {editingCategory ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Subcategory Dialog */}
      <Dialog
        open={subcategoryDialogOpen}
        onOpenChange={setSubcategoryDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingSubcategory ? "Edit Subcategory" : "Create Subcategory"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 px-6 py-5">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingSubcategory) setSlug(slugify(e.target.value));
                }}
                placeholder="Subcategory name"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="subcategory-slug"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Description (optional)</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description..."
                rows={2}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Display Order</Label>
              <Input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setDisplayOrder(val < 0 ? 0 : val);
                }}
              />
              {displayOrder < 0 && (
                <p className="text-xs text-destructive mt-1">
                  Display order cannot be negative
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSubcategoryDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveSubcategory}
              disabled={
                !name ||
                !slug ||
                displayOrder < 0 ||
                createSubcategoryMutation.isPending ||
                updateSubcategoryMutation.isPending
              }
            >
              {editingSubcategory ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
