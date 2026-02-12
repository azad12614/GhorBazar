/**
 * Storage Bucket Constants and Configuration
 * This module provides strict TypeScript enums and helper functions
 * for Supabase Storage bucket management to prevent bucket routing errors.
 */

export enum StorageBucket {
  USER_PROFILE = "User_Profile",
  PRODUCT_IMG = "Product_Img",
  VENDOR_DOC = "Vendor_Doc",
  SITE_IMG = "Site_Img",
  BANNER_IMG = "Banner_Img",
}

// Upload type categories for determining the correct bucket
export enum UploadType {
  USER_PROFILE_PICTURE = "user_profile_picture",
  PRODUCT_IMAGE = "product_image",
  VENDOR_DOCUMENT = "vendor_document",
  SITE_IMAGE = "site_image",
  BANNER_IMAGE = "banner_image",
}

// Map upload types to their corresponding storage buckets
// This ensures consistent bucket selection across the application
const UPLOAD_TYPE_TO_BUCKET_MAP: Record<UploadType, StorageBucket> = {
  [UploadType.USER_PROFILE_PICTURE]: StorageBucket.USER_PROFILE,
  [UploadType.PRODUCT_IMAGE]: StorageBucket.PRODUCT_IMG,
  [UploadType.VENDOR_DOCUMENT]: StorageBucket.VENDOR_DOC,
  [UploadType.SITE_IMAGE]: StorageBucket.SITE_IMG,
  [UploadType.BANNER_IMAGE]: StorageBucket.BANNER_IMG,
};

/**
 * Get the appropriate storage bucket for a given upload type
 * @param uploadType - The type of file being uploaded
 * @returns The storage bucket name
 * @throws Error if upload type is not recognized
 */
export function getBucketForUploadType(uploadType: UploadType): StorageBucket {
  const bucket = UPLOAD_TYPE_TO_BUCKET_MAP[uploadType];

  if (!bucket) {
    throw new Error(
      `Unrecognized upload type: ${uploadType}. Cannot determine storage bucket.`,
    );
  }

  return bucket;
}

/**
 * Get maximum file size in bytes for a storage bucket
 * @param bucket - The storage bucket
 * @returns Maximum file size in bytes
 */
export function getMaxFileSize(bucket: StorageBucket): number {
  // Use a map for strict single-path selection
  const MAX_FILE_SIZES: Record<StorageBucket, number> = {
    [StorageBucket.USER_PROFILE]: 15 * 1024 * 1024, // 15MB
    [StorageBucket.PRODUCT_IMG]: 20 * 1024 * 1024, // 20MB
    [StorageBucket.VENDOR_DOC]: 20 * 1024 * 1024, // 20MB
    [StorageBucket.SITE_IMG]: 10 * 1024 * 1024, // 10MB
    [StorageBucket.BANNER_IMG]: 10 * 1024 * 1024, // 10MB
  };

  const maxSize = MAX_FILE_SIZES[bucket];
  if (maxSize === undefined) {
    throw new Error(
      `Unknown bucket type: ${bucket}. Cannot determine maximum file size.`,
    );
  }

  return maxSize;
}

/**
 * Validate if a content type is allowed for a specific bucket
 * @param bucket - The storage bucket
 * @param contentType - MIME type of the file
 * @returns True if content type is valid for the bucket
 */
export function validateFileType(
  bucket: StorageBucket,
  contentType: string,
): boolean {
  // Use a map for strict validation - prevents fall-through bugs
  const validationRules: Record<StorageBucket, (ct: string) => boolean> = {
    [StorageBucket.VENDOR_DOC]: (ct) => ct === "application/pdf",
    [StorageBucket.PRODUCT_IMG]: (ct) => ct.startsWith("image/"),
    [StorageBucket.USER_PROFILE]: (ct) => ct.startsWith("image/"),
    [StorageBucket.SITE_IMG]: (ct) => ct.startsWith("image/"),
    [StorageBucket.BANNER_IMG]: (ct) => ct.startsWith("image/"),
  };

  const validator = validationRules[bucket];
  if (!validator) {
    throw new Error(
      `Unknown bucket type: ${bucket}. Cannot validate file type.`,
    );
  }

  return validator(contentType);
}

/**
 * Get allowed MIME types for a bucket (for display/documentation)
 * @param bucket - The storage bucket
 * @returns Array of allowed MIME types
 */
export function getAllowedMimeTypes(bucket: StorageBucket): string[] {
  // Use a map for strict single-path selection
  const ALLOWED_MIME_TYPES: Record<StorageBucket, string[]> = {
    [StorageBucket.VENDOR_DOC]: ["application/pdf"],
    [StorageBucket.PRODUCT_IMG]: [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ],
    [StorageBucket.USER_PROFILE]: [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ],
    [StorageBucket.SITE_IMG]: [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ],
    [StorageBucket.BANNER_IMG]: [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ],
  };

  const allowedTypes = ALLOWED_MIME_TYPES[bucket];
  if (!allowedTypes) {
    throw new Error(
      `Unknown bucket type: ${bucket}. Cannot determine allowed MIME types.`,
    );
  }

  return allowedTypes;
}
