import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState, useEffect } from "react";

import { requireVendor } from "@/lib/auth-guards";
import { client, queryClient } from "@/utils/orpc";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/utils/error";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const Route = createFileRoute("/vendor/products/$productId/edit")({
  component: EditProduct,
  beforeLoad: async (opts) => {
    const session = await requireVendor({ context: opts.context });
    return { session };
  },
});

// Unit type options for the select dropdown
const unitTypeOptions = [
  { value: "piece", label: "Piece" },
  { value: "bag", label: "Bag" },
  { value: "kg", label: "Kilogram (kg)" },
  { value: "gram", label: "Gram" },
  { value: "ton", label: "Ton" },
  { value: "sqft", label: "Square Feet (sqft)" },
  { value: "cft", label: "Cubic Feet (cft)" },
  { value: "meter", label: "Meter" },
  { value: "liter", label: "Liter" },
  { value: "gallon", label: "Gallon" },
] as const;

// Product status options
const statusOptions = [
  { value: "draft", label: "Draft (not visible to buyers)" },
  { value: "active", label: "Active (visible to buyers)" },
  { value: "inactive", label: "Inactive (hidden from buyers)" },
] as const;

interface UploadedImage {
  id?: string;
  url: string;
  altText?: string;
  displayOrder: number;
  isUploading?: boolean;
  tempId?: string;
  isNew?: boolean;
}

// Type for categories returned from API
interface Category {
  id: string;
  name: string;
  slug: string;
  subcategories: { id: string; name: string; slug: string }[];
}

interface ProductImage {
  id: string;
  url: string;
  altText: string | null;
  displayOrder: number;
}

type EditableProductStatus = "draft" | "active" | "inactive";

function EditProduct() {
  const navigate = useNavigate();
  const { productId } = Route.useParams();
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletedImageIds, setDeletedImageIds] = useState<string[]>([]);

  // Fetch categories for the dropdown
  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ["vendor", "categories"],
    queryFn: async () => {
      return (await client.vendor.getCategories()) as Category[];
    },
  });

  // Fetch product data
  const {
    data: product,
    isLoading: productLoading,
    error: productError,
  } = useQuery({
    queryKey: ["vendor", "product", productId],
    queryFn: async () => {
      return await client.vendor.getProduct({ productId });
    },
  });

  // Initialize form with product data
  useEffect(() => {
    if (product) {
      setSelectedCategoryId(product.categoryId);
      // Set initial images
      if (product.images && product.images.length > 0) {
        setUploadedImages(
          (product.images as ProductImage[]).map((img) => ({
            id: img.id,
            url: img.url,
            altText: img.altText ?? undefined,
            displayOrder: img.displayOrder,
            isNew: false,
          })),
        );
      }
    }
  }, [product]);

  // Image upload mutation
  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      // Read file as base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const result = await client.vendor.uploadProductImage({
        fileData: base64,
        fileName: file.name,
        contentType: file.type,
      });

      return result;
    },
  });

  // Update product mutation
  const updateProductMutation = useMutation({
    mutationFn: async (data: {
      productId: string;
      name?: string;
      categoryId?: string;
      subcategoryId?: string | null;
      description?: string;
      specifications?: string;
      brand?: string;
      price?: number;
      salePrice?: number | null;
      stockQuantity?: number;
      lowStockThreshold?: number;
      unitType?: string;
      minimumOrderQuantity?: number;
      status?: EditableProductStatus;
      thumbnailUrl?: string;
    }) => {
      return await client.vendor.updateProduct({
        ...data,
        unitType: data.unitType as
          | "piece"
          | "bag"
          | "kg"
          | "gram"
          | "ton"
          | "sqft"
          | "cft"
          | "meter"
          | "liter"
          | "gallon"
          | undefined,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["vendor", "products"] });
      void queryClient.invalidateQueries({
        queryKey: ["vendor", "product", productId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["vendor", "productCount"],
      });
      toast.success("Product updated successfully!");
      void navigate({ to: "/vendor/products" });
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "updating your product"));
    },
  });

  // Add image to product mutation
  const addImageMutation = useMutation({
    mutationFn: async (data: {
      productId: string;
      url: string;
      altText?: string;
      displayOrder: number;
    }) => {
      return await client.vendor.addProductImage(data);
    },
  });

  // Delete image mutation
  const deleteImageMutation = useMutation({
    mutationFn: async (data: { imageId: string; productId: string }) => {
      return await client.vendor.deleteProductImage(data);
    },
  });

  const form = useForm({
    defaultValues: {
      name: product?.name ?? "",
      categoryId: product?.categoryId ?? "",
      subcategoryId: product?.subcategoryId ?? "",
      description: product?.description ?? "",
      specifications: product?.specifications ?? "",
      brand: product?.brand ?? "",
      price: product?.price?.toString() ?? "",
      salePrice: product?.salePrice?.toString() ?? "",
      stockQuantity: product?.stockQuantity?.toString() ?? "",
      lowStockThreshold: product?.lowStockThreshold?.toString() ?? "5",
      unitType: product?.unitType ?? "piece",
      minimumOrderQuantity: product?.minimumOrderQuantity?.toString() ?? "1",
      status: (product?.status ?? "draft") as EditableProductStatus,
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);

      try {
        // Validate required fields
        if (!value.name.trim()) {
          toast.error("Product name is required");
          return;
        }
        if (!value.categoryId) {
          toast.error("Please select a category");
          return;
        }
        if (!value.price || parseFloat(value.price) <= 0) {
          toast.error("Please enter a valid price");
          return;
        }
        if (
          value.stockQuantity === "" ||
          parseInt(value.stockQuantity, 10) < 0
        ) {
          toast.error("Please enter a valid stock quantity");
          return;
        }

        // Validate sale price
        if (
          value.salePrice &&
          parseFloat(value.salePrice) >= parseFloat(value.price)
        ) {
          toast.error("Sale price must be less than the regular price");
          return;
        }

        // Delete removed images
        for (const imageId of deletedImageIds) {
          try {
            await deleteImageMutation.mutateAsync({ imageId, productId });
          } catch (error) {
            console.error("Failed to delete image:", error);
          }
        }

        // Add new images
        const newImages = uploadedImages.filter(
          (img) => img.isNew && !img.isUploading,
        );
        for (const img of newImages) {
          try {
            await addImageMutation.mutateAsync({
              productId,
              url: img.url,
              altText: img.altText,
              displayOrder: img.displayOrder,
            });
          } catch (error) {
            console.error("Failed to add image:", error);
          }
        }

        // Update the product
        const productData = {
          productId,
          name: value.name.trim(),
          categoryId: value.categoryId,
          subcategoryId: value.subcategoryId || null,
          description: value.description.trim() || undefined,
          specifications: value.specifications.trim() || undefined,
          brand: value.brand.trim() || undefined,
          price: parseFloat(value.price),
          salePrice: value.salePrice ? parseFloat(value.salePrice) : null,
          stockQuantity: parseInt(value.stockQuantity, 10),
          lowStockThreshold: parseInt(value.lowStockThreshold, 10),
          unitType: value.unitType,
          minimumOrderQuantity: parseInt(value.minimumOrderQuantity, 10),
          status: value.status as EditableProductStatus,
          thumbnailUrl: uploadedImages[0]?.url,
        };

        await updateProductMutation.mutateAsync(productData);
      } catch {
        // Error is handled by mutation
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  // Reset form when product data loads
  useEffect(() => {
    if (product) {
      form.reset();
      form.setFieldValue("name", product.name);
      form.setFieldValue("categoryId", product.categoryId);
      form.setFieldValue("subcategoryId", product.subcategoryId ?? "");
      form.setFieldValue("description", product.description ?? "");
      form.setFieldValue("specifications", product.specifications ?? "");
      form.setFieldValue("brand", product.brand ?? "");
      form.setFieldValue("price", product.price?.toString() ?? "");
      form.setFieldValue("salePrice", product.salePrice?.toString() ?? "");
      form.setFieldValue(
        "stockQuantity",
        product.stockQuantity?.toString() ?? "",
      );
      form.setFieldValue(
        "lowStockThreshold",
        product.lowStockThreshold?.toString() ?? "5",
      );
      form.setFieldValue("unitType", product.unitType ?? "piece");
      form.setFieldValue(
        "minimumOrderQuantity",
        product.minimumOrderQuantity?.toString() ?? "1",
      );
      // Map out_of_stock to inactive for editing purposes
      const editableStatus =
        product.status === "out_of_stock" ? "inactive" : product.status;
      form.setFieldValue("status", editableStatus as EditableProductStatus);
    }
  }, [product, form]);

  // Handle image upload
  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    // Check max images limit
    if (uploadedImages.length + files.length > 5) {
      toast.error("Maximum 5 images allowed per product");
      return;
    }

    for (const file of Array.from(files)) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a valid image file`);
        continue;
      }

      // Validate file size (max 15MB)
      if (file.size > 15 * 1024 * 1024) {
        toast.error(`${file.name} exceeds the 15MB size limit`);
        continue;
      }

      const tempId = crypto.randomUUID();

      // Add placeholder
      setUploadedImages((prev) => [
        ...prev,
        {
          url: URL.createObjectURL(file),
          displayOrder: prev.length,
          isUploading: true,
          tempId,
          isNew: true,
        },
      ]);

      try {
        const result = await uploadImageMutation.mutateAsync(file);

        // Replace placeholder with actual URL
        setUploadedImages((prev) =>
          prev.map((img) =>
            img.tempId === tempId
              ? {
                  url: result.url,
                  displayOrder: img.displayOrder,
                  isUploading: false,
                  isNew: true,
                }
              : img,
          ),
        );

        toast.success(`${file.name} uploaded successfully`);
      } catch {
        // Remove failed upload
        setUploadedImages((prev) =>
          prev.filter((img) => img.tempId !== tempId),
        );
        toast.error(`Failed to upload ${file.name}`);
      }
    }

    // Clear the input
    event.target.value = "";
  };

  // Handle image removal
  const handleRemoveImage = (index: number) => {
    const imageToRemove = uploadedImages[index];

    // If it's an existing image (has an ID), add to deleted list
    if (imageToRemove?.id) {
      setDeletedImageIds((prev) => [...prev, imageToRemove.id!]);
    }

    setUploadedImages((prev) => {
      const newImages = [...prev];
      newImages.splice(index, 1);
      // Update display orders
      return newImages.map((img, i) => ({ ...img, displayOrder: i }));
    });
  };

  // Get subcategories for selected category
  const subcategories =
    categories?.find((cat) => cat.id === selectedCategoryId)?.subcategories ??
    [];

  if (categoriesLoading || productLoading) {
    return (
      <div className="min-h-screen bg-gradient-soft">
        <div className="container mx-auto p-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-muted-foreground">Loading product...</div>
          </div>
        </div>
      </div>
    );
  }

  if (productError || !product) {
    return (
      <div className="min-h-screen bg-gradient-soft">
        <div className="container mx-auto p-6">
          <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
            <div className="text-destructive">Product not found</div>
            <Link
              to="/vendor/products"
              className={buttonVariants({ variant: "outline" })}
            >
              Back to Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-soft">
      <div className="container mx-auto p-6 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link
              to="/vendor/dashboard"
              className="hover:text-foreground transition-colors"
            >
              Dashboard
            </Link>
            <span>/</span>
            <Link
              to="/vendor/products"
              className="hover:text-foreground transition-colors"
            >
              Products
            </Link>
            <span>/</span>
            <span className="text-foreground">Edit Product</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Edit Product
          </h1>
          <p className="text-muted-foreground mt-1">
            Update your product details
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void form.handleSubmit();
          }}
          className="space-y-6"
        >
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>
                Update the basic details of your product
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Product Name */}
              <form.Field name="name">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Product Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      placeholder="Enter product name"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      maxLength={200}
                    />
                    <p className="text-xs text-muted-foreground">
                      {field.state.value.length}/200 characters
                    </p>
                  </div>
                )}
              </form.Field>

              {/* Category */}
              <form.Field name="categoryId">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor="categoryId">
                      Category <span className="text-destructive">*</span>
                    </Label>
                    <select
                      id="categoryId"
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      value={field.state.value}
                      onChange={(e) => {
                        field.handleChange(e.target.value);
                        setSelectedCategoryId(e.target.value);
                        // Reset subcategory when category changes
                        form.setFieldValue("subcategoryId", "");
                      }}
                      onBlur={field.handleBlur}
                    >
                      <option value="">Select a category</option>
                      {categories?.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </form.Field>

              {/* Subcategory */}
              {subcategories.length > 0 && (
                <form.Field name="subcategoryId">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="subcategoryId">Subcategory</Label>
                      <select
                        id="subcategoryId"
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      >
                        <option value="">
                          Select a subcategory (optional)
                        </option>
                        {subcategories.map((sub) => (
                          <option key={sub.id} value={sub.id}>
                            {sub.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </form.Field>
              )}

              {/* Brand */}
              <form.Field name="brand">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor="brand">Brand (optional)</Label>
                    <Input
                      id="brand"
                      placeholder="Enter brand name"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      maxLength={100}
                    />
                  </div>
                )}
              </form.Field>
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description & Specifications</CardTitle>
              <CardDescription>
                Provide detailed information about your product
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Description */}
              <form.Field name="description">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <textarea
                      id="description"
                      className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="Enter a detailed description of your product..."
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      maxLength={5000}
                    />
                    <p className="text-xs text-muted-foreground">
                      {field.state.value.length}/5000 characters
                    </p>
                  </div>
                )}
              </form.Field>

              {/* Specifications */}
              <form.Field name="specifications">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor="specifications">
                      Specifications (optional)
                    </Label>
                    <textarea
                      id="specifications"
                      className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="Enter technical specifications, dimensions, materials, etc."
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      maxLength={5000}
                    />
                  </div>
                )}
              </form.Field>
            </CardContent>
          </Card>

          {/* Pricing & Stock */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing & Inventory</CardTitle>
              <CardDescription>
                Update your pricing and stock information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Price */}
                <form.Field name="price">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="price">
                        Price (৳) <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                    </div>
                  )}
                </form.Field>

                {/* Sale Price */}
                <form.Field name="salePrice">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="salePrice">
                        Sale Price (৳) (optional)
                      </Label>
                      <Input
                        id="salePrice"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                      <p className="text-xs text-muted-foreground">
                        Leave empty if product is not on sale
                      </p>
                    </div>
                  )}
                </form.Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Stock Quantity */}
                <form.Field name="stockQuantity">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="stockQuantity">
                        Stock Quantity{" "}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="stockQuantity"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                    </div>
                  )}
                </form.Field>

                {/* Low Stock Threshold */}
                <form.Field name="lowStockThreshold">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="lowStockThreshold">
                        Low Stock Alert Threshold
                      </Label>
                      <Input
                        id="lowStockThreshold"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="5"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                      <p className="text-xs text-muted-foreground">
                        You&apos;ll be alerted when stock falls below this
                        number
                      </p>
                    </div>
                  )}
                </form.Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Unit Type */}
                <form.Field name="unitType">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="unitType">Unit Type</Label>
                      <select
                        id="unitType"
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                        value={field.state.value}
                        onChange={(e) =>
                          field.handleChange(
                            e.target.value as
                              | "piece"
                              | "bag"
                              | "kg"
                              | "gram"
                              | "ton"
                              | "sqft"
                              | "cft"
                              | "meter"
                              | "liter"
                              | "gallon",
                          )
                        }
                        onBlur={field.handleBlur}
                      >
                        {unitTypeOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </form.Field>

                {/* Minimum Order Quantity */}
                <form.Field name="minimumOrderQuantity">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="minimumOrderQuantity">
                        Minimum Order Quantity
                      </Label>
                      <Input
                        id="minimumOrderQuantity"
                        type="number"
                        min="1"
                        step="1"
                        placeholder="1"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                    </div>
                  )}
                </form.Field>
              </div>
            </CardContent>
          </Card>

          {/* Images */}
          <Card>
            <CardHeader>
              <CardTitle>Product Images</CardTitle>
              <CardDescription>
                Upload up to 5 images. The first image will be used as the
                thumbnail.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Image Upload */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(e) => void handleImageUpload(e)}
                    className="hidden"
                    id="product-images"
                    disabled={uploadedImages.length >= 5}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      document.getElementById("product-images")?.click()
                    }
                    disabled={uploadedImages.length >= 5}
                  >
                    <svg
                      className="mr-2 h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    Add Images
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {uploadedImages.length}/5 images
                  </span>
                </div>

                <p className="text-xs text-muted-foreground">
                  Accepted formats: JPEG, PNG, WebP. Maximum size: 15MB per
                  image.
                </p>

                {/* Image Preview Grid */}
                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {uploadedImages.map((image, index) => (
                      <div
                        key={image.id || image.tempId || image.url}
                        className="relative group aspect-square rounded-lg overflow-hidden border bg-muted"
                      >
                        <img
                          src={image.url}
                          alt={image.altText || `Product image ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {image.isUploading && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <div className="h-6 w-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                        {!image.isUploading && (
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="absolute top-2 right-2 p-1 bg-black/70 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                        )}
                        {index === 0 && (
                          <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 text-white text-xs rounded">
                            Thumbnail
                          </span>
                        )}
                        {image.isNew && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 bg-green-600 text-white text-xs rounded">
                            New
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Status */}
          <Card>
            <CardHeader>
              <CardTitle>Product Status</CardTitle>
              <CardDescription>
                Choose the visibility of your product
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form.Field name="status">
                {(field) => (
                  <div className="space-y-3">
                    {statusOptions.map((option) => (
                      <label
                        key={option.value}
                        className="flex items-center gap-3 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="status"
                          value={option.value}
                          checked={field.state.value === option.value}
                          onChange={() =>
                            field.handleChange(
                              option.value as EditableProductStatus,
                            )
                          }
                          className="h-4 w-4 text-primary"
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </form.Field>
            </CardContent>
          </Card>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => void navigate({ to: "/vendor/products" })}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-gradient-hero hover:opacity-90"
              disabled={isSubmitting || uploadImageMutation.isPending}
            >
              {isSubmitting ? (
                <>
                  <div className="mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Saving Changes...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
