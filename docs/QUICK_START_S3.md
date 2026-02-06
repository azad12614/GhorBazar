# Quick Start: Bun S3 Storage

## Import

```typescript
import {
  uploadFile,
  deleteFile,
  getPublicUrl,
  generateFilePath,
  fileExists,
  downloadFile,
  listFiles,
  getPresignedUrl,
} from "@GhorBazar/auth/storage-service-s3";
```

## Upload File

```typescript
const filePath = generateFilePath(userId, "filename.jpg");
const publicUrl = await uploadFile(
  "User_Profile", // or "Product_Img", "Vendor_Doc", "Site_Img"
  filePath,
  imageBuffer, // Buffer or base64 string
  "image/jpeg",
);
```

## Delete File

```typescript
await deleteFile("User_Profile", filePath);
```

## Get Public URL

```typescript
const url = getPublicUrl("User_Profile", filePath);
```

## Check if File Exists

```typescript
const exists = await fileExists("User_Profile", filePath);
```

## Download File

```typescript
const blob = await downloadFile("User_Profile", filePath);
const buffer = await blob.arrayBuffer();
```

## List Files

```typescript
// All files in bucket
const allFiles = await listFiles("User_Profile");

// Files for specific user
const userFiles = await listFiles("User_Profile", "user-123/");
```

## Presigned URL (Temporary Access)

```typescript
const url = getPresignedUrl("Vendor_Doc", filePath, 3600); // 1 hour
```

## Buckets

- **User_Profile**: 15MB, image/\* only
- **Product_Img**: 20MB, image/\* only
- **Vendor_Doc**: 20MB, application/pdf only
- **Site_Img**: 10MB, image/\* only

## Environment

```bash
S3_ENDPOINT="http://127.0.0.1:54321/storage/v1/s3"
S3_ACCESS_KEY="625729a08b95bf1b7ff351a663f3a23c"
S3_SECRET_KEY="850181e4652dd023b7a98c58ae0d2d34bd487ee0cc3254aed6eda37307425907"
S3_REGION="local"
```

## Test

```bash
bun examples/s3-storage-example.ts
```
