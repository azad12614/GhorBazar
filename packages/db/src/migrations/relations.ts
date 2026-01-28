/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { relations } from "drizzle-orm/relations";
import {
  user,
  account,
  session,
  adminActivityLog,
  platformSetting,
  vendorProfile,
  vendorDocument,
  category,
  product,
  subcategory,
  buyerAddress,
  buyerProfile,
  productImage,
  featuredProduct,
} from "./schema";

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const userRelations = relations(user, ({ many }) => ({
  accounts: many(account),
  sessions: many(session),
  adminActivityLogs_adminId: many(adminActivityLog, {
    relationName: "adminActivityLog_adminId_user_id",
  }),
  adminActivityLogs_targetUserId: many(adminActivityLog, {
    relationName: "adminActivityLog_targetUserId_user_id",
  }),
  platformSettings: many(platformSetting),
  vendorDocuments: many(vendorDocument),
  products: many(product),
  buyerAddresses: many(buyerAddress),
  buyerProfiles: many(buyerProfile),
  vendorProfiles: many(vendorProfile),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const adminActivityLogRelations = relations(
  adminActivityLog,
  ({ one }) => ({
    user_adminId: one(user, {
      fields: [adminActivityLog.adminId],
      references: [user.id],
      relationName: "adminActivityLog_adminId_user_id",
    }),
    user_targetUserId: one(user, {
      fields: [adminActivityLog.targetUserId],
      references: [user.id],
      relationName: "adminActivityLog_targetUserId_user_id",
    }),
  }),
);

export const platformSettingRelations = relations(
  platformSetting,
  ({ one }) => ({
    user: one(user, {
      fields: [platformSetting.updatedBy],
      references: [user.id],
    }),
  }),
);

export const vendorDocumentRelations = relations(vendorDocument, ({ one }) => ({
  vendorProfile: one(vendorProfile, {
    fields: [vendorDocument.vendorProfileId],
    references: [vendorProfile.id],
  }),
  user: one(user, {
    fields: [vendorDocument.verifiedBy],
    references: [user.id],
  }),
}));

export const vendorProfileRelations = relations(
  vendorProfile,
  ({ one, many }) => ({
    vendorDocuments: many(vendorDocument),
    user: one(user, {
      fields: [vendorProfile.userId],
      references: [user.id],
    }),
  }),
);

export const productRelations = relations(product, ({ one, many }) => ({
  category: one(category, {
    fields: [product.categoryId],
    references: [category.id],
  }),
  subcategory: one(subcategory, {
    fields: [product.subcategoryId],
    references: [subcategory.id],
  }),
  user: one(user, {
    fields: [product.vendorId],
    references: [user.id],
  }),
  productImages: many(productImage),
  featuredProducts: many(featuredProduct),
}));

export const categoryRelations = relations(category, ({ many }) => ({
  products: many(product),
  subcategories: many(subcategory),
}));

export const subcategoryRelations = relations(subcategory, ({ one, many }) => ({
  products: many(product),
  category: one(category, {
    fields: [subcategory.categoryId],
    references: [category.id],
  }),
}));

export const buyerAddressRelations = relations(buyerAddress, ({ one }) => ({
  user: one(user, {
    fields: [buyerAddress.userId],
    references: [user.id],
  }),
}));

export const buyerProfileRelations = relations(buyerProfile, ({ one }) => ({
  user: one(user, {
    fields: [buyerProfile.userId],
    references: [user.id],
  }),
}));

export const productImageRelations = relations(productImage, ({ one }) => ({
  product: one(product, {
    fields: [productImage.productId],
    references: [product.id],
  }),
}));

export const featuredProductRelations = relations(
  featuredProduct,
  ({ one }) => ({
    product: one(product, {
      fields: [featuredProduct.productId],
      references: [product.id],
    }),
  }),
);
