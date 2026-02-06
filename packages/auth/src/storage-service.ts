import { createClient } from "@supabase/supabase-js";
import { env } from "@GhorBazar/env/server";

// Create Supabase client with service role key for backend operations
const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

// Storage buckets for different file types (must match Supabase bucket names)
export type StorageBucket =
  | "User_Profile"
  | "Product_Img"
  | "Vendor_Doc"
  | "Site_Img";

/**
 * Get max file size in bytes for a bucket
 */
function getMaxFileSize(bucket: StorageBucket): number {
  switch (bucket) {
    case "User_Profile":
      return 15 * 1024 * 1024; // 15MB
    case "Product_Img":
    case "Vendor_Doc":
      return 20 * 1024 * 1024; // 20MB
    case "Site_Img":
      return 10 * 1024 * 1024; // 10MB
    default:
      return 10 * 1024 * 1024; // 10MB default
  }
}

/**
 * Validate file type for a bucket
 */
function validateFileType(bucket: StorageBucket, contentType: string): boolean {
  switch (bucket) {
    case "Vendor_Doc":
      return contentType === "application/pdf";
    case "Product_Img":
    case "User_Profile":
    case "Site_Img":
      return contentType.startsWith("image/");
    default:
      return false;
  }
}

/**
 * Upload a file to Supabase Storage
 * @param bucket - Storage bucket name
 * @param path - File path in the bucket
 * @param file - File buffer or base64 string
 * @param contentType - MIME type of the file
 * @returns Public URL of the uploaded file
 */
export async function uploadFile(
  bucket: StorageBucket,
  path: string,
  file: Buffer | string,
  contentType: string,
): Promise<string> {
  // Validate file type
  if (!validateFileType(bucket, contentType)) {
    throw new Error(`Invalid file type ${contentType} for bucket ${bucket}`);
  }

  // Convert base64 to buffer if necessary
  let fileBuffer: Buffer;
  if (typeof file === "string") {
    // Remove data URL prefix if present (e.g., "data:image/png;base64,")
    const base64Data = file.replace(/^data:.*?;base64,/, "");
    fileBuffer = Buffer.from(base64Data, "base64");
  } else {
    fileBuffer = file;
  }

  // Validate file size
  const maxSize = getMaxFileSize(bucket);
  if (fileBuffer.length > maxSize) {
    throw new Error(
      `File size (${(fileBuffer.length / 1024 / 1024).toFixed(2)}MB) exceeds maximum allowed size (${maxSize / 1024 / 1024}MB) for bucket ${bucket}`,
    );
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, fileBuffer, {
      contentType,
      upsert: true, // Replace if file already exists
    });

  if (error) {
    console.error("Supabase Storage upload error:", error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }

  // Get public URL
  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(data.path);

  return publicUrl;
}

/**
 * Delete a file from Supabase Storage
 * @param bucket - Storage bucket name
 * @param path - File path in the bucket
 */
export async function deleteFile(
  bucket: StorageBucket,
  path: string,
): Promise<void> {
  const { error } = await supabase.storage.from(bucket).remove([path]);

  if (error) {
    console.error("Supabase Storage delete error:", error);
    throw new Error(`Failed to delete file: ${error.message}`);
  }
}

/**
 * Get a public URL for a file in Supabase Storage
 * @param bucket - Storage bucket name
 * @param path - File path in the bucket
 * @returns Public URL of the file
 */
export function getPublicUrl(bucket: StorageBucket, path: string): string {
  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(path);

  return publicUrl;
}

/**
 * Generate a unique file path for storage
 * @param userId - User ID
 * @param fileName - Original file name
 * @returns Unique file path
 */
export function generateFilePath(userId: string, fileName: string): string {
  const timestamp = Date.now();
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
  return `${userId}/${timestamp}-${sanitizedFileName}`;
}
