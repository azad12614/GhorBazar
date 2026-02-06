# Supabase S3 with Bun - Setup Summary

## ✅ What's Been Configured

### 1. Environment Variables

Your `.env` file has all required S3 credentials:

```bash
# S3 Storage (Supabase S3-compatible)
S3_ENDPOINT="http://127.0.0.1:54321/storage/v1/s3"
S3_ACCESS_KEY="625729a08b95bf1b7ff351a663f3a23c"
S3_SECRET_KEY="850181e4652dd023b7a98c58ae0d2d34bd487ee0cc3254aed6eda37307425907"
S3_REGION="local"
```

### 2. Buckets Created

You've created 4 buckets in Supabase Studio:

| Bucket         | Max Size | File Types      | Purpose                               |
| -------------- | -------- | --------------- | ------------------------------------- |
| `User_Profile` | 15MB     | image/\*        | User profile pictures                 |
| `Product_Img`  | 20MB     | image/\*        | Product images                        |
| `Vendor_Doc`   | 20MB     | application/pdf | Vendor documents (NID, Trade License) |
| `Site_Img`     | 10MB     | image/\*        | Site homepage banners and assets      |

### 3. New Storage Service

Created `packages/auth/src/storage-service-s3.ts` with Bun's native S3 client.

## 🚀 How to Use

### Basic Usage

```typescript
import {
  uploadFile,
  deleteFile,
  getPublicUrl,
  generateFilePath,
} from "@GhorBazar/auth/storage-service-s3";

// Upload a profile picture
const userId = "user-123";
const filePath = generateFilePath(userId, "profile.jpg");
const imageBuffer = Buffer.from(/* your image data */);

const publicUrl = await uploadFile(
  "User_Profile",
  filePath,
  imageBuffer,
  "image/jpeg",
);

console.log("Uploaded:", publicUrl);
// Output: http://127.0.0.1:54321/storage/v1/object/public/User_Profile/user-123/1234567890-profile.jpg
```

### Upload from Base64

```typescript
const base64Image = "data:image/png;base64,iVBORw0KG...";

const publicUrl = await uploadFile(
  "Product_Img",
  generateFilePath(vendorId, "product.png"),
  base64Image,
  "image/png",
);
```

### Upload PDF Document

```typescript
const pdfBuffer = Buffer.from(/* PDF data */);

const publicUrl = await uploadFile(
  "Vendor_Doc",
  generateFilePath(vendorId, "trade-license.pdf"),
  pdfBuffer,
  "application/pdf",
);
```

### Additional Features

```typescript
// Check if file exists
const exists = await fileExists("Product_Img", "path/to/image.jpg");

// Get file size
const size = await getFileSize("Product_Img", "path/to/image.jpg");

// Get file metadata
const metadata = await getFileMetadata("Product_Img", "path/to/image.jpg");
// Returns: { etag, lastModified, size, type }

// Download file
const blob = await downloadFile("Product_Img", "path/to/image.jpg");
const buffer = await blob.arrayBuffer();

// List files for a user
const files = await listFiles("User_Profile", "user-123/");

// Generate presigned URL (temporary access)
const presignedUrl = getPresignedUrl("Vendor_Doc", "path/to/doc.pdf", 3600);
```

## 🔄 Migration from Old Supabase SDK

### Option 1: Gradual Migration

Keep both storage services during migration:

```typescript
// Old code
import { uploadFile } from "@GhorBazar/auth/storage-service";

// New code
import { uploadFile } from "@GhorBazar/auth/storage-service-s3";
```

The API is 100% compatible for:

- `uploadFile(bucket, path, file, contentType)`
- `deleteFile(bucket, path)`
- `getPublicUrl(bucket, path)`
- `generateFilePath(userId, fileName)`

### Option 2: Alias Import

Update your barrel export to use the new service:

```typescript
// packages/auth/src/index.ts
export * from "./storage-service-s3"; // Changed from storage-service
```

Then all existing imports will automatically use the new S3 service!

## 📊 API Comparison

### Supabase SDK vs Bun S3

| Feature        | Supabase SDK | Bun S3 | Notes              |
| -------------- | ------------ | ------ | ------------------ |
| Upload         | ✅           | ✅     | Bun is faster      |
| Delete         | ✅           | ✅     | Same functionality |
| Get URL        | ✅           | ✅     | Same URLs          |
| List Files     | ❌           | ✅     | New in S3 version  |
| File Exists    | ❌           | ✅     | New in S3 version  |
| Get Size       | ❌           | ✅     | New in S3 version  |
| Metadata       | ❌           | ✅     | New in S3 version  |
| Presigned URLs | ❌           | ✅     | New in S3 version  |
| Bundle Size    | ~500KB       | Native | Bun is lighter     |

## 🎯 Benefits of Bun S3

1. **Better Performance**: Native Bun implementation is faster
2. **Smaller Bundle**: No external dependencies
3. **More Features**: Additional methods like `exists()`, `size()`, `stat()`, `presign()`
4. **Standard S3 API**: Portable to AWS S3, MinIO, etc.
5. **Type Safety**: Full TypeScript support

## 🔍 Testing

Run the example to test all features:

```bash
bun examples/s3-storage-example.ts
```

This will test:

- Upload file
- Check if exists
- Get public URL
- Download file
- List files
- Delete file
- File size validation
- File type validation

## 🌐 URLs

- **Studio**: http://127.0.0.1:54323 - View and manage buckets
- **API**: http://127.0.0.1:54321
- **Public files**: http://127.0.0.1:54321/storage/v1/object/public/{bucket}/{path}

## 📝 File Validation

The service automatically validates:

### File Size Limits

- User_Profile: Max 15MB
- Product_Img: Max 20MB
- Vendor_Doc: Max 20MB
- Site_Img: Max 10MB

### File Types

- User_Profile: Only images (image/\*)
- Product_Img: Only images (image/\*)
- Vendor_Doc: Only PDFs (application/pdf)
- Site_Img: Only images (image/\*)

Invalid files will throw an error before upload.

## 🔐 Security

### RLS Policies (Configure in Supabase Studio)

Recommended policies:

1. Users can only upload to folders named with their user ID
2. Anyone can view public files
3. Users can only delete their own files

Example folder structure:

```
User_Profile/
  user-123/
    1234567890-avatar.jpg
  user-456/
    9876543210-photo.png
```

## 🐛 Troubleshooting

### "Bucket not found"

- Verify bucket exists in Studio: http://127.0.0.1:54323
- Check bucket name matches exactly (case-sensitive)

### "Access denied"

- Check S3_ACCESS_KEY and S3_SECRET_KEY in .env
- Verify bucket is public in Studio

### "File type not allowed"

- Check contentType matches bucket requirements
- For Vendor_Doc: Only "application/pdf" allowed
- For images: Must start with "image/"

### "File too large"

- Check file size against bucket limits
- User_Profile: 15MB max
- Product_Img, Vendor_Doc: 20MB max
- Site_Img: 10MB max

## 🚀 Production Setup

For production, get S3 credentials from Supabase Dashboard:

1. Go to: https://supabase.com/dashboard/project/{your-project}/settings/api
2. Scroll to "S3 Access Keys"
3. Copy the credentials

Update your production .env:

```bash
S3_ENDPOINT="https://your-project.supabase.co/storage/v1/s3"
S3_ACCESS_KEY="your-production-access-key"
S3_SECRET_KEY="your-production-secret-key"
S3_REGION="ap-south-1"  # or your Supabase region
```

## 📚 Next Steps

1. ✅ Environment variables configured
2. ✅ Buckets created
3. ✅ Storage service implemented
4. 🔲 Test with example: `bun examples/s3-storage-example.ts`
5. 🔲 Update existing code to use new storage service
6. 🔲 Configure RLS policies in Supabase Studio
7. 🔲 Deploy to production with production credentials

## 💡 Tips

- Use `generateFilePath()` to create unique paths
- Store file paths in your database for reference
- Use presigned URLs for temporary access to private files
- Enable CORS in Supabase for client-side uploads
- Consider image optimization before upload (resize, compress)
