import { env } from "@GhorBazar/env/server";
import { S3Client } from "bun";
import {
  StorageBucket,
  UploadType,
  getBucketForUploadType,
  getMaxFileSize,
  validateFileType,
} from "./storage-constants";

// Re-export for backward compatibility
export { StorageBucket, UploadType, getBucketForUploadType };

/**
 * Create S3 client for a specific bucket
 * @param bucket - Storage bucket enum value
 */
function getS3Client(bucket: StorageBucket): S3Client {
  return new S3Client({
    endpoint: env.S3_ENDPOINT,
    accessKeyId: env.S3_ACCESS_KEY,
    secretAccessKey: env.S3_SECRET_KEY,
    region: env.S3_REGION,
    bucket,
  });
}

/**
 * Upload a file to S3-compatible Supabase Storage using Bun's S3 client
 * @param bucket - Storage bucket enum value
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
  // Validate file type using centralized validation
  if (!validateFileType(bucket, contentType)) {
    throw new Error(
      `Invalid file type "${contentType}" for bucket "${bucket}". This bucket does not accept this file type.`,
    );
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

  try {
    const s3 = getS3Client(bucket);

    // Upload to S3 using Bun's native client
    await s3.write(path, fileBuffer, {
      type: contentType,
    });

    // Construct public URL Format: {SUPABASE_URL}/storage/v1/object/public/{bucket}/{path}
    const baseUrl = env.S3_ENDPOINT.replace("/storage/v1/s3", "");
    const publicUrl = `${baseUrl}/storage/v1/object/public/${bucket}/${path}`;

    return publicUrl;
  } catch (error) {
    console.error(`[S3 Upload Error] Bucket: ${bucket}, Path: ${path}`, error);
    throw new Error(
      `Failed to upload file: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Delete a file from S3-compatible Supabase Storage
 * @param bucket - Storage bucket name
 * @param path - File path in the bucket
 */
export async function deleteFile(
  bucket: StorageBucket,
  path: string,
): Promise<void> {
  try {
    const s3 = getS3Client(bucket);
    await s3.delete(path);
  } catch (error) {
    console.error("S3 delete error:", error);
    throw new Error(
      `Failed to delete file: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Get a public URL for a file in S3-compatible Supabase Storage
 * @param bucket - Storage bucket name
 * @param path - File path in the bucket
 * @returns Public URL of the file
 */
export function getPublicUrl(bucket: StorageBucket, path: string): string {
  const baseUrl = env.S3_ENDPOINT.replace("/storage/v1/s3", "");
  return `${baseUrl}/storage/v1/object/public/${bucket}/${path}`;
}

/**
 * Check if a file exists in S3 storage
 * @param bucket - Storage bucket name
 * @param path - File path in the bucket
 * @returns True if file exists, false otherwise
 */
export async function fileExists(
  bucket: StorageBucket,
  path: string,
): Promise<boolean> {
  try {
    const s3 = getS3Client(bucket);
    return await s3.exists(path);
  } catch {
    return false;
  }
}

/**
 * Get file size in bytes
 * @param bucket - Storage bucket name
 * @param path - File path in the bucket
 * @returns File size in bytes
 */
export async function getFileSize(
  bucket: StorageBucket,
  path: string,
): Promise<number> {
  try {
    const s3 = getS3Client(bucket);
    return await s3.size(path);
  } catch (error) {
    console.error("S3 size error:", error);
    throw new Error(
      `Failed to get file size: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Get file metadata
 * @param bucket - Storage bucket name
 * @param path - File path in the bucket
 * @returns File metadata
 */
export async function getFileMetadata(
  bucket: StorageBucket,
  path: string,
): Promise<{ etag: string; lastModified: Date; size: number; type: string }> {
  try {
    const s3 = getS3Client(bucket);
    return await s3.stat(path);
  } catch (error) {
    console.error("S3 stat error:", error);
    throw new Error(
      `Failed to get file metadata: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Download a file from S3 storage
 * @param bucket - Storage bucket name
 * @param path - File path in the bucket
 * @returns File as Blob
 */
export function downloadFile(bucket: StorageBucket, path: string): Blob {
  try {
    const s3 = getS3Client(bucket);
    const file = s3.file(path);

    // S3File extends Blob, so we can return it directly
    return file;
  } catch (error) {
    console.error("S3 download error:", error);
    throw new Error(
      `Failed to download file: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * List files in a bucket with optional prefix
 * @param bucket - Storage bucket name
 * @param prefix - Optional prefix to filter files
 * @param maxKeys - Maximum number of files to return (default: 1000)
 * @returns Array of file keys
 */
export async function listFiles(
  bucket: StorageBucket,
  prefix?: string,
  maxKeys?: number,
): Promise<string[]> {
  try {
    const s3 = getS3Client(bucket);
    const result = await s3.list({
      prefix,
      maxKeys,
    });

    // The result is an array of S3File objects
    return (result as any[]).map((item: any) => item.key);
  } catch (error) {
    console.error("S3 list error:", error);
    throw new Error(
      `Failed to list files: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Generate a presigned URL for temporary access
 * @param bucket - Storage bucket name
 * @param path - File path in the bucket
 * @param expiresIn - Expiration time in seconds (default: 3600 = 1 hour)
 * @returns Presigned URL
 */
export function getPresignedUrl(
  bucket: StorageBucket,
  path: string,
  expiresIn = 3600,
): string {
  const s3 = getS3Client(bucket);
  return s3.presign(path, { expiresIn });
}

/**
 * The Vendor_Doc bucket is private. Turn a stored document URL into a link that
 * works for ten minutes.
 */
export function signVendorDocumentUrl(storedUrl: string): string {
  const marker = `/${StorageBucket.VENDOR_DOC}/`;
  const start = storedUrl.indexOf(marker);
  if (start === -1) {
    console.warn("Refused to sign a URL outside the vendor document bucket");
    return "";
  }

  const path = storedUrl.slice(start + marker.length);
  return getPresignedUrl(StorageBucket.VENDOR_DOC, path, 10 * 60);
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
