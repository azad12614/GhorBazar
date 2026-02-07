import { ORPCError } from "@orpc/server";
import { z } from "zod";
import {
  createVendorWithProfile,
  getUserWithVendorProfile,
  getUserByEmail,
  createVendorDocument,
  getVendorDocumentsWithProfile,
  getVendorProfileIdByUserId,
  updateVendorDocument,
  deleteVendorDocument,
} from "@GhorBazar/db";
import {
  auth,
  uploadFile,
  generateFilePath,
  StorageBucket,
} from "@GhorBazar/auth";
import {
  generateOTP,
  sendVerificationOTP,
} from "@GhorBazar/auth/email-service";
import { db } from "@GhorBazar/db";
import { verification } from "@GhorBazar/db/schema/auth";

import { protectedProcedure, publicProcedure } from "../index";

export const vendorRouter = {
  // Vendor registration endpoint (public)
  registerVendor: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(8),
        name: z.string().min(2),
        businessName: z.string().min(2),
        contactPhone: z.string().regex(/^\+?[\d\s\-()]+$/),
        contactAddress: z.string().optional(),
      }),
    )
    .handler(async ({ input }) => {
      try {
        console.log("Vendor registration started for email:", input.email);

        // Check if email already exists
        const existingUser = await getUserByEmail(input.email);

        if (existingUser) {
          throw new Error(
            `An account with email ${input.email} already exists. Each email can only be registered once. Please use a different email or sign in with your existing account.`,
          );
        }

        // 1. Create user account via Better Auth's internal API
        const result = await auth.api.signUpEmail({
          body: {
            email: input.email,
            password: input.password,
            name: input.name,
          },
        });

        if (!result?.user?.id) {
          console.error("Better Auth signup failed: No user returned");
          throw new ORPCError("BAD_REQUEST");
        }

        const userId = result.user.id;
        console.log("User created successfully with ID:", userId);

        // 2. Update user role to vendor and create vendor profile
        await createVendorWithProfile({
          userId,
          businessName: input.businessName,
          contactPhone: input.contactPhone,
          contactAddress: input.contactAddress,
        });

        console.log("Vendor profile created successfully");

        // 3. Send verification OTP email
        try {
          const otp = generateOTP();
          const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

          // Store OTP in verification table
          await db.insert(verification).values({
            id: crypto.randomUUID(),
            identifier: input.email,
            value: otp,
            expiresAt,
            type: "email_verification",
          });

          // Send OTP email
          await sendVerificationOTP(input.email, otp);
          console.log("✅ Verification OTP sent to:", input.email);
        } catch (emailError) {
          // Log error but don't fail registration
          console.error("⚠️ Failed to send verification email:", emailError);
          // Vendor account is created, they can verify later
        }

        return { success: true, userId };
      } catch (error) {
        console.error("Vendor registration error:", error);
        // Handle errors
        if (error instanceof ORPCError) {
          throw error;
        }
        console.error(
          "Vendor registration failed:",
          error instanceof Error ? error.message : error,
        );
        throw new ORPCError("INTERNAL_SERVER_ERROR");
      }
    }),

  // Complete onboarding after OAuth (protected)
  completeOnboarding: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
        businessName: z.string().min(2),
        contactPhone: z.string().regex(/^\+?[\d\s\-()]+$/),
        contactAddress: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      try {
        console.log("Completing vendor onboarding for user:", input.userId);

        // Ensure user is completing their own profile
        if (context.session?.user?.id !== input.userId) {
          throw new ORPCError("FORBIDDEN");
        }

        // Update user role to vendor and create vendor profile
        await createVendorWithProfile({
          userId: input.userId,
          businessName: input.businessName,
          contactPhone: input.contactPhone,
          contactAddress: input.contactAddress,
        });

        console.log("Vendor onboarding completed successfully");
        return { success: true };
      } catch (error) {
        console.error("Vendor onboarding error:", error);
        if (error instanceof ORPCError) {
          throw error;
        }
        console.error(
          "Vendor onboarding failed:",
          error instanceof Error ? error.message : error,
        );
        throw new ORPCError("INTERNAL_SERVER_ERROR");
      }
    }),

  // Get vendor profile (protected)
  getProfile: protectedProcedure.handler(async ({ context }) => {
    const userRole = context.session?.user?.role;
    if (userRole !== "vendor") {
      throw new ORPCError("FORBIDDEN");
    }

    const userData = await getUserWithVendorProfile(context.session.user.id);
    return userData?.vendorProfile ?? null;
  }),

  // Upload vendor document (protected)
  uploadDocument: protectedProcedure
    .input(
      z.object({
        documentType: z.enum(["trade_license", "nid", "tax_certificate"]),
        fileData: z.string(), // Base64 encoded file data
        fileName: z.string(),
        contentType: z.string(),
        documentNumber: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const vendorProfileId = await getVendorProfileIdByUserId(
        context.session.user.id,
      );
      if (!vendorProfileId) {
        throw new ORPCError("NOT_FOUND");
      }

      try {
        // Validate file format - must match storage-service.ts allowlist for Vendor_Doc bucket
        const validImageTypes = ["image/jpeg", "image/png"];
        const validDocTypes = ["application/pdf"];
        const validTypes = [...validImageTypes, ...validDocTypes];

        console.log("Upload validation - contentType:", input.contentType);
        console.log("Upload validation - fileName:", input.fileName);
        console.log("Upload validation - documentType:", input.documentType);
        console.log(
          "Upload validation - documentNumber:",
          input.documentNumber,
        );

        if (!validTypes.includes(input.contentType)) {
          console.error("Invalid content type:", input.contentType);
          throw new ORPCError("BAD_REQUEST", {
            message: `Invalid file type: ${input.contentType}. Only images (JPEG, PNG, WebP) and PDF files are allowed.`,
          });
        }

        // Upload file to Supabase Storage
        const filePath = generateFilePath(
          context.session.user.id,
          input.fileName,
        );
        const publicUrl = await uploadFile(
          StorageBucket.VENDOR_DOC,
          filePath,
          input.fileData,
          input.contentType,
        );

        // Save document record to database with pending status
        // Documents will be reviewed and approved by admin
        await createVendorDocument({
          vendorProfileId,
          documentType: input.documentType,
          documentUrl: publicUrl,
          documentNumber: input.documentNumber,
          autoApprove: false, // Requires admin approval
        });

        // Vendor profile remains in "pending" status until admin approves

        return { success: true, documentUrl: publicUrl };
      } catch (error) {
        console.error("Document upload error:", error);
        if (error instanceof ORPCError) {
          throw error;
        }
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        console.error("Upload failed with message:", errorMessage);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: `Document upload failed: ${errorMessage}`,
        });
      }
    }),

  // Get vendor documents (protected)
  getDocuments: protectedProcedure.handler(async ({ context }) => {
    const userRole = context.session?.user?.role;
    if (userRole !== "vendor") {
      throw new ORPCError("FORBIDDEN");
    }

    return await getVendorDocumentsWithProfile(context.session.user.id);
  }),

  // Update vendor document (protected)
  updateDocument: protectedProcedure
    .input(
      z.object({
        documentId: z.string(),
        documentUrl: z.string().url(),
        documentNumber: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      await updateVendorDocument(input.documentId, {
        documentUrl: input.documentUrl,
        documentNumber: input.documentNumber,
      });

      return { success: true };
    }),

  // Delete vendor document (protected)
  deleteDocument: protectedProcedure
    .input(z.object({ documentId: z.string() }))
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      await deleteVendorDocument(input.documentId);

      return { success: true };
    }),

  // =====================================
  // VENDOR PRODUCT MANAGEMENT ENDPOINTS
  // =====================================

  // Get categories with subcategories for product form
  getCategories: protectedProcedure.handler(async ({ context }) => {
    const userRole = context.session?.user?.role;
    if (userRole !== "vendor") {
      throw new ORPCError("FORBIDDEN");
    }

    const { getCategoriesWithSubcategories } = await import("@GhorBazar/db");
    return await getCategoriesWithSubcategories();
  }),

  // Create a new product
  createProduct: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2).max(200),
        categoryId: z.string(),
        subcategoryId: z.string().optional(),
        description: z.string().max(5000).optional(),
        specifications: z.string().max(5000).optional(),
        brand: z.string().max(100).optional(),
        price: z.number().positive(),
        salePrice: z.number().positive().optional(),
        stockQuantity: z.number().int().min(0),
        lowStockThreshold: z.number().int().min(0).optional(),
        unitType: z
          .enum([
            "piece",
            "bag",
            "kg",
            "gram",
            "ton",
            "sqft",
            "cft",
            "meter",
            "liter",
            "gallon",
          ])
          .optional(),
        minimumOrderQuantity: z.number().int().min(1).optional(),
        status: z.enum(["draft", "active", "inactive"]).optional(),
        thumbnailUrl: z.string().url().optional(),
        weight: z.number().positive().optional(),
        length: z.number().positive().optional(),
        width: z.number().positive().optional(),
        height: z.number().positive().optional(),
        images: z
          .array(
            z.object({
              url: z.string().url(),
              altText: z.string().optional(),
              displayOrder: z.number().int().min(0),
            }),
          )
          .max(5)
          .optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const vendorId = context.session.user.id;

      // Check vendor verification status
      const vendorData = await getUserWithVendorProfile(vendorId);
      if (vendorData?.vendorProfile?.verificationStatus !== "approved") {
        throw new ORPCError("FORBIDDEN", {
          message:
            "Your vendor account must be verified before adding products",
        });
      }

      // Check name uniqueness
      const { isProductNameUnique, createProduct, addProductImages } =
        await import("@GhorBazar/db");

      const isUnique = await isProductNameUnique(vendorId, input.name);
      if (!isUnique) {
        throw new ORPCError("BAD_REQUEST", {
          message:
            "You already have a product with this name. Please use a different name.",
        });
      }

      // Validate sale price
      if (input.salePrice && input.salePrice >= input.price) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Sale price must be less than the regular price",
        });
      }

      try {
        // Create product
        const newProduct = await createProduct({
          vendorId,
          name: input.name,
          categoryId: input.categoryId,
          subcategoryId: input.subcategoryId,
          description: input.description,
          specifications: input.specifications,
          brand: input.brand,
          price: input.price,
          salePrice: input.salePrice,
          stockQuantity: input.stockQuantity,
          lowStockThreshold: input.lowStockThreshold,
          unitType: input.unitType,
          minimumOrderQuantity: input.minimumOrderQuantity,
          status: input.status,
          thumbnailUrl: input.thumbnailUrl,
          weight: input.weight,
          length: input.length,
          width: input.width,
          height: input.height,
        });

        // Add images if provided
        if (input.images && input.images.length > 0) {
          await addProductImages(newProduct.id, input.images);
        }

        return { success: true, product: newProduct };
      } catch (error) {
        console.error("Product creation error:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to create product",
        });
      }
    }),

  // Upload product image to Supabase Storage
  uploadProductImage: protectedProcedure
    .input(
      z.object({
        fileData: z.string(), // Base64 encoded
        fileName: z.string(),
        contentType: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const vendorId = context.session.user.id;

      // Validate image type
      const validImageTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
      ];

      if (!validImageTypes.includes(input.contentType)) {
        throw new ORPCError("BAD_REQUEST", {
          message: `Invalid file type: ${input.contentType}. Only JPEG, PNG, and WebP images are allowed.`,
        });
      }

      try {
        // Generate unique file path
        const filePath = `${vendorId}/${Date.now()}-${input.fileName}`;
        const publicUrl = await uploadFile(
          StorageBucket.PRODUCT_IMG,
          filePath,
          input.fileData,
          input.contentType,
        );

        return { success: true, url: publicUrl };
      } catch (error) {
        console.error("Image upload error:", error);
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: `Image upload failed: ${errorMessage}`,
        });
      }
    }),

  // Get vendor's products with pagination
  getProducts: protectedProcedure
    .input(
      z.object({
        page: z.number().int().min(1).optional().default(1),
        limit: z.number().int().min(1).max(100).optional().default(20),
        status: z
          .enum(["draft", "active", "inactive", "out_of_stock"])
          .optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const { getVendorProducts } = await import("@GhorBazar/db");
      return await getVendorProducts({
        vendorId: context.session.user.id,
        page: input.page,
        limit: input.limit,
        status: input.status,
      });
    }),

  // Get single product by ID
  getProduct: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const { getVendorProductById } = await import("@GhorBazar/db");
      const product = await getVendorProductById(
        input.productId,
        context.session.user.id,
      );

      if (!product) {
        throw new ORPCError("NOT_FOUND", {
          message: "Product not found",
        });
      }

      return product;
    }),

  // Update a product
  updateProduct: protectedProcedure
    .input(
      z.object({
        productId: z.string(),
        name: z.string().min(2).max(200).optional(),
        categoryId: z.string().optional(),
        subcategoryId: z.string().nullable().optional(),
        description: z.string().max(5000).optional(),
        specifications: z.string().max(5000).optional(),
        brand: z.string().max(100).optional(),
        price: z.number().positive().optional(),
        salePrice: z.number().positive().nullable().optional(),
        stockQuantity: z.number().int().min(0).optional(),
        lowStockThreshold: z.number().int().min(0).optional(),
        unitType: z
          .enum([
            "piece",
            "bag",
            "kg",
            "gram",
            "ton",
            "sqft",
            "cft",
            "meter",
            "liter",
            "gallon",
          ])
          .optional(),
        minimumOrderQuantity: z.number().int().min(1).optional(),
        status: z.enum(["draft", "active", "inactive"]).optional(),
        thumbnailUrl: z.string().url().optional(),
        weight: z.number().positive().nullable().optional(),
        length: z.number().positive().nullable().optional(),
        width: z.number().positive().nullable().optional(),
        height: z.number().positive().nullable().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const vendorId = context.session.user.id;
      const { productId, ...updateData } = input;

      // Check name uniqueness if name is being updated
      if (updateData.name) {
        const { isProductNameUnique } = await import("@GhorBazar/db");
        const isUnique = await isProductNameUnique(
          vendorId,
          updateData.name,
          productId,
        );
        if (!isUnique) {
          throw new ORPCError("BAD_REQUEST", {
            message:
              "You already have a product with this name. Please use a different name.",
          });
        }
      }

      // Validate sale price
      if (
        updateData.salePrice &&
        updateData.price &&
        updateData.salePrice >= updateData.price
      ) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Sale price must be less than the regular price",
        });
      }

      try {
        const { updateProduct } = await import("@GhorBazar/db");
        const updated = await updateProduct(productId, vendorId, updateData);

        if (!updated) {
          throw new ORPCError("NOT_FOUND", {
            message:
              "Product not found or you don't have permission to update it",
          });
        }

        return { success: true, product: updated };
      } catch (error) {
        if (error instanceof ORPCError) throw error;
        console.error("Product update error:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to update product",
        });
      }
    }),

  // Delete a product
  deleteProduct: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      try {
        const { deleteProduct } = await import("@GhorBazar/db");
        const deleted = await deleteProduct(
          input.productId,
          context.session.user.id,
        );

        if (!deleted) {
          throw new ORPCError("NOT_FOUND", {
            message:
              "Product not found or you don't have permission to delete it",
          });
        }

        return { success: true };
      } catch (error) {
        if (error instanceof ORPCError) throw error;
        console.error("Product delete error:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to delete product",
        });
      }
    }),

  // Add image to product
  addProductImage: protectedProcedure
    .input(
      z.object({
        productId: z.string(),
        url: z.string().url(),
        altText: z.string().optional(),
        displayOrder: z.number().int().min(0).optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      // Verify product belongs to vendor
      const { getVendorProductById, addProductImage } =
        await import("@GhorBazar/db");
      const product = await getVendorProductById(
        input.productId,
        context.session.user.id,
      );

      if (!product) {
        throw new ORPCError("NOT_FOUND", {
          message: "Product not found",
        });
      }

      // Check image limit (max 5)
      if (product.images.length >= 5) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Maximum 5 images allowed per product",
        });
      }

      const newImage = await addProductImage({
        productId: input.productId,
        url: input.url,
        altText: input.altText,
        displayOrder: input.displayOrder ?? product.images.length,
      });

      return { success: true, image: newImage };
    }),

  // Delete product image
  deleteProductImage: protectedProcedure
    .input(
      z.object({
        productId: z.string(),
        imageId: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      // Verify product belongs to vendor
      const { getVendorProductById, deleteProductImage } =
        await import("@GhorBazar/db");
      const product = await getVendorProductById(
        input.productId,
        context.session.user.id,
      );

      if (!product) {
        throw new ORPCError("NOT_FOUND", {
          message: "Product not found",
        });
      }

      const deleted = await deleteProductImage(input.imageId, input.productId);

      if (!deleted) {
        throw new ORPCError("NOT_FOUND", {
          message: "Image not found",
        });
      }

      return { success: true };
    }),

  // Get vendor product count (for dashboard)
  getProductCount: protectedProcedure.handler(async ({ context }) => {
    const userRole = context.session?.user?.role;
    if (userRole !== "vendor") {
      throw new ORPCError("FORBIDDEN");
    }

    const { getVendorProductCount } = await import("@GhorBazar/db");
    const count = await getVendorProductCount(context.session.user.id);
    return { count };
  }),

  // =====================================
  // VENDOR ORDER MANAGEMENT ENDPOINTS
  // =====================================

  // Get vendor's orders grouped by order with pagination
  getOrders: protectedProcedure
    .input(
      z.object({
        page: z.number().int().min(1).optional().default(1),
        limit: z.number().int().min(1).max(50).optional().default(10),
        status: z
          .enum([
            "pending",
            "payment_pending",
            "payment_confirmed",
            "processing",
            "ready_to_ship",
            "shipped",
            "in_transit",
            "out_for_delivery",
            "delivered",
            "cancelled",
            "refund_requested",
            "refunded",
            "failed",
          ])
          .optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const { getVendorOrders } = await import("@GhorBazar/db");
      const result = await getVendorOrders(
        context.session.user.id,
        1,
        500,
        input.status,
      );

      // Group flat item rows into per-order objects
      const orderMap = new Map<
        string,
        {
          id: string;
          orderNumber: string;
          status: string;
          createdAt: Date;
          vendorSubtotal: number;
          items: {
            id: string;
            productName: string;
            quantity: number;
            subtotal: string;
            status: string;
          }[];
        }
      >();

      for (const item of result.items) {
        if (!orderMap.has(item.orderId)) {
          orderMap.set(item.orderId, {
            id: item.orderId,
            orderNumber: item.orderNumber,
            status: item.orderStatus,
            createdAt: item.orderCreatedAt,
            vendorSubtotal: 0,
            items: [],
          });
        }
        const entry = orderMap.get(item.orderId)!;
        entry.items.push({
          id: item.itemId,
          productName: item.productName,
          quantity: item.quantity,
          subtotal: item.subtotal,
          status: item.itemStatus,
        });
        entry.vendorSubtotal += parseFloat(item.subtotal);
      }

      const orders = Array.from(orderMap.values());
      const totalCount = orders.length;
      const start = (input.page - 1) * input.limit;
      const paginated = orders.slice(start, start + input.limit);

      return {
        orders: paginated,
        pagination: {
          totalCount,
          totalPages: Math.ceil(totalCount / input.limit),
          currentPage: input.page,
          pageSize: input.limit,
        },
      };
    }),

  // Get single order for vendor (items filtered to this vendor only)
  getVendorOrder: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const vendorId = context.session.user.id;
      const { getOrderById: fetchOrder } = await import("@GhorBazar/db");
      const orderData = await fetchOrder(input.orderId);

      // Only expose items belonging to this vendor
      const vendorItems = orderData.items.filter(
        (item: { vendorId: string }) => item.vendorId === vendorId,
      );
      if (vendorItems.length === 0) {
        throw new ORPCError("NOT_FOUND", { message: "Order not found" });
      }

      return { ...orderData, items: vendorItems };
    }),

  // Advance order to its next status (vendor action)
  updateVendorOrderStatus: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
        status: z.enum(["processing", "ready_to_ship", "shipped", "delivered"]),
        notes: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const vendorId = context.session.user.id;
      const { getOrderById: fetchOrder, updateOrderStatus: setStatus } =
        await import("@GhorBazar/db");
      const orderData = await fetchOrder(input.orderId);

      // Verify vendor has items in this order
      const hasItems = orderData.items.some(
        (item: { vendorId: string }) => item.vendorId === vendorId,
      );
      if (!hasItems) {
        throw new ORPCError("NOT_FOUND", { message: "Order not found" });
      }

      // Enforce valid status transitions
      const validTransitions: Record<string, string[]> = {
        payment_pending: ["processing"],
        payment_confirmed: ["processing"],
        processing: ["ready_to_ship"],
        ready_to_ship: ["shipped"],
        shipped: ["delivered"],
      };

      const allowed = validTransitions[orderData.status];
      if (!allowed?.includes(input.status)) {
        throw new ORPCError("BAD_REQUEST", {
          message: `Cannot transition order from "${orderData.status}" to "${input.status}"`,
        });
      }

      await setStatus(input.orderId, input.status, input.notes, vendorId);

      return { success: true };
    }),

  // Cancel order (vendor-initiated – always full refund to buyer)
  cancelVendorOrder: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
        reason: z.string().min(1),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const vendorId = context.session.user.id;
      const {
        getOrderById: fetchOrder,
        updateOrderStatus: setStatus,
        getPaymentByOrderId,
      } = await import("@GhorBazar/db");

      const orderData = await fetchOrder(input.orderId);

      // Verify vendor owns at least one item in this order
      const hasItems = orderData.items.some(
        (item: { vendorId: string }) => item.vendorId === vendorId,
      );
      if (!hasItems) {
        throw new ORPCError("NOT_FOUND", { message: "Order not found" });
      }

      // Vendor may only cancel while payment has NOT been completed
      const paymentData = await getPaymentByOrderId(input.orderId);
      if (paymentData?.status === "completed") {
        throw new ORPCError("BAD_REQUEST", {
          message:
            "Cannot cancel – payment has already been received. Contact support if needed.",
        });
      }

      // Cancel (no refund needed – buyer never paid)
      await setStatus(
        input.orderId,
        "cancelled",
        `Cancelled by vendor: ${input.reason}`,
        vendorId,
      );

      return { success: true };
    }),

  // Vendor confirms they have sent the refund – system records it
  confirmRefund: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const vendorId = context.session.user.id;
      const {
        getOrderById: fetchOrder,
        getPaymentByOrderId,
        processRefund,
        updateOrderStatus: setStatus,
      } = await import("@GhorBazar/db");

      const orderData = await fetchOrder(input.orderId);

      const hasItems = orderData.items.some(
        (item: { vendorId: string }) => item.vendorId === vendorId,
      );
      if (!hasItems) {
        throw new ORPCError("NOT_FOUND", { message: "Order not found" });
      }

      if (orderData.status !== "refund_requested") {
        throw new ORPCError("BAD_REQUEST", {
          message: "Order is not in refund-requested status",
        });
      }

      const paymentData = await getPaymentByOrderId(input.orderId);
      if (paymentData?.status !== "completed") {
        throw new ORPCError("BAD_REQUEST", {
          message: "Payment not completed – nothing to refund",
        });
      }

      // Derive refund amount from order + tracking history
      const total = Number.parseFloat(orderData.total);
      const deliveryFee = Number.parseFloat(orderData.deliveryFee);
      const tracking: { status: string; notes: string | null }[] =
        orderData.tracking || [];

      const wasShipped = tracking.some((t) =>
        ["shipped", "in_transit", "out_for_delivery", "delivered"].includes(
          t.status,
        ),
      );
      const cancelEntry = tracking.find((t) => t.status === "cancelled");
      const isVendorCancel =
        cancelEntry?.notes?.includes("Cancelled by vendor") ?? false;

      const refundAmount =
        isVendorCancel || !wasShipped
          ? total
          : Math.max(0, total - 2 * deliveryFee);

      // Record the refund on the payment (skip auto order-update)
      await processRefund(
        paymentData.id,
        refundAmount,
        `Refund confirmed by vendor`,
        vendorId,
        true, // skipOrderUpdate – we set it explicitly below
      );

      // Mark order as refunded
      await setStatus(
        input.orderId,
        "refunded",
        `Refund ৳${refundAmount.toFixed(2)} confirmed and processed by vendor`,
        vendorId,
      );

      return { success: true, refundAmount };
    }),

  // Vendor confirms online payment (bKash / Nagad) has been received
  confirmVendorPayment: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const vendorId = context.session.user.id;
      const {
        getOrderById: fetchOrder,
        getPaymentByOrderId,
        updatePaymentStatus,
      } = await import("@GhorBazar/db");

      const orderData = await fetchOrder(input.orderId);

      const hasItems = orderData.items.some(
        (item: { vendorId: string }) => item.vendorId === vendorId,
      );
      if (!hasItems) {
        throw new ORPCError("NOT_FOUND", { message: "Order not found" });
      }

      if (orderData.status !== "pending") {
        throw new ORPCError("BAD_REQUEST", {
          message: "Order is not awaiting payment verification",
        });
      }

      const paymentData = await getPaymentByOrderId(input.orderId);
      if (!paymentData) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Payment record not found",
        });
      }

      if (paymentData.status !== "processing") {
        throw new ORPCError("BAD_REQUEST", {
          message: "Payment is not pending verification",
        });
      }

      // Mark payment completed → updatePaymentStatus auto-transitions order to payment_confirmed
      await updatePaymentStatus(paymentData.id, "completed");

      return { success: true };
    }),
};
