# Migration from Supabase Storage SDK to Bun S3 Client

## Why Migrate?

1. **Better Performance**: Bun's native S3 client is faster than the Supabase SDK
2. **Smaller Bundle**: No need for the `@supabase/supabase-js` package for storage
3. **Standard S3 API**: More portable if you decide to switch storage providers
4. **Native Integration**: Better integration with Bun runtime

## Migration Steps

### Step 1: Environment Variables ✅

Your `.env` file already has all the required S3 credentials:

```bash
S3_ENDPOINT="http://127.0.0.1:54321/storage/v1/s3"
S3_ACCESS_KEY="625729a08b95bf1b7ff351a663f3a23c"
S3_SECRET_KEY="850181e4652dd023b7a98c58ae0d2d34bd487ee0cc3254aed6eda37307425907"
S3_REGION="local"
```

### Step 2: Create S3 Buckets ✅

Your buckets are already created in Supabase Studio:

- `User_Profile` - 15MB, image/\* - User profile pictures
- `Product_Img` - 20MB, image/\* - Product images
- `Vendor_Doc` - 20MB, application/pdf - Vendor documents (NID, Trade License, etc.)
- `Site_Img` - 10MB, image/\* - Site homepage banners and assets

### Step 3: Configure Bucket Policies (Optional)

If you need to set specific RLS policies:

1. Open Supabase Studio: http://127.0.0.1:54323
2. Go to Storage → Buckets
3. Click on each bucket and configure policies as needed

### Step 4: Update Code

Replace imports in your code:

**Before:**

```typescript
import {
  uploadFile,
  deleteFile,
  getPublicUrl,
} from "@GhorBazar/auth/storage-service";
```

**After:**

```typescript
import {
  uploadFile,
  deleteFile,
  getPublicUrl,
} from "@GhorBazar/auth/storage-service-s3";
```

The API is **100% compatible** - no code changes needed! Just change the import.

### Step 5: Test the Migration

Test uploading and downloading files:

```typescript
import {
  uploadFile,
  getPublicUrl,
  generateFilePath,
} from "@GhorBazar/auth/storage-service-s3";

// Upload a file
const filePath = generateFilePath("user-123", "profile.jpg");
const imageBuffer = Buffer.from(/* your image data */);
const publicUrl = await uploadFile(
  "User_Profile",
  filePath,
  imageBuffer,
  "image/jpeg",
);

console.log("File uploaded:", publicUrl);
```

### Step 6: Remove Old Dependency (Optional)

Once everything works, you can remove the Supabase JS client if you're only using it for storage:

```bash
bun remove @supabase/supabase-js
```

**Note:** Keep it if you're using Supabase Auth or Realtime features!

## API Comparison

### Upload File

```typescript
// Old (Supabase SDK)
const { data, error } = await supabase.storage
  .from(bucket)
  .upload(path, fileBuffer, { contentType, upsert: true });

// New (Bun S3)
await s3.write(fileBuffer, {
  bucket,
  key: path,
  type: contentType,
});
```

### Delete File

```typescript
// Old (Supabase SDK)
const { error } = await supabase.storage.from(bucket).remove([path]);

// New (Bun S3)
await s3.delete({
  bucket,
  key: path,
});
```

### Get Public URL

```typescript
// Old (Supabase SDK)
const {
  data: { publicUrl },
} = supabase.storage.from(bucket).getPublicUrl(path);

// New (Bun S3)
const baseUrl = env.S3_ENDPOINT.replace("/storage/v1/s3", "");
const publicUrl = `${baseUrl}/storage/v1/object/public/${bucket}/${path}`;
```

## New Features Available

The new S3 implementation includes additional methods:

```typescript
// Check if file exists
const exists = await fileExists("Product_Img", "path/to/image.jpg");

// Download file
const buffer = await downloadFile("Product_Img", "path/to/image.jpg");

// List files in bucket
const files = await listFiles("Product_Img", "user-123/"); // with prefix
```

## Rollback Plan

If you need to rollback:

1. Change imports back to `storage-service.ts`
2. No data migration needed - files remain in Supabase Storage
3. Both implementations use the same storage backend

## Production Deployment

For production, update your environment variables:

```bash
# Production Supabase
S3_ENDPOINT="https://your-project.supabase.co/storage/v1/s3"
S3_ACCESS_KEY="your-production-access-key"
S3_SECRET_KEY="your-production-secret-key"
S3_REGION="ap-south-1"  # or your region
```

You can get these from Supabase Dashboard → Settings → API → S3 Access Keys

## Troubleshooting

### Bucket doesn't exist

```bash
# Recreate buckets
bun scripts/setup-s3-buckets.ts
```

### File upload fails

- Check bucket permissions in Supabase Studio
- Verify S3 credentials in .env
- Ensure bucket is public (for public URLs)

### URLs don't work

- Verify `S3_ENDPOINT` is correct
- Check if bucket has public access enabled
- For local dev: ensure Supabase is running (`npx supabase status`)
