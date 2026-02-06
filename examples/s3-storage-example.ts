#!/usr/bin/env bun
/**
 * Example usage of Bun S3 storage service
 * Run with: bun examples/s3-storage-example.ts
 */

import {
  uploadFile,
  deleteFile,
  getPublicUrl,
  generateFilePath,
  fileExists,
  downloadFile,
  listFiles,
} from "../packages/auth/src/storage-service-s3";

async function exampleUsage() {
  console.log("📦 Bun S3 Storage Service - Example Usage\n");

  // Example 1: Upload a file
  console.log("1️⃣ Uploading a file...");
  const userId = "user-123";
  const fileName = "test-image.png";

  // Create a sample image buffer (1x1 transparent PNG)
  const sampleImage = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  );

  const filePath = generateFilePath(userId, fileName);
  console.log(`   File path: ${filePath}`);

  try {
    const publicUrl = await uploadFile(
      "User_Profile",
      filePath,
      sampleImage,
      "image/png",
    );
    console.log(`   ✅ Uploaded successfully!`);
    console.log(`   📍 Public URL: ${publicUrl}\n`);

    // Example 2: Check if file exists
    console.log("2️⃣ Checking if file exists...");
    const exists = await fileExists("User_Profile", filePath);
    console.log(`   ${exists ? "✅" : "❌"} File exists: ${exists}\n`);

    // Example 3: Get public URL
    console.log("3️⃣ Getting public URL...");
    const url = getPublicUrl("User_Profile", filePath);
    console.log(`   📍 URL: ${url}\n`);

    // Example 4: Download file
    console.log("4️⃣ Downloading file...");
    const downloadedBlob = downloadFile("User_Profile", filePath);
    console.log(`   ✅ Downloaded ${downloadedBlob.size} bytes\n`);

    // Example 5: List files for user
    console.log("5️⃣ Listing files for user...");
    const userFiles = await listFiles("User_Profile", userId);
    console.log(`   📁 Found ${userFiles.length} file(s):`);
    userFiles.forEach((file) => console.log(`      - ${file}`));
    console.log();

    // Example 6: Delete file
    console.log("6️⃣ Deleting file...");
    await deleteFile("User_Profile", filePath);
    console.log(`   ✅ File deleted successfully\n`);

    // Verify deletion
    const stillExists = await fileExists("User_Profile", filePath);
    console.log(
      `   ${stillExists ? "❌" : "✅"} File still exists: ${stillExists}`,
    );
  } catch (error) {
    console.error("❌ Error:", error);
  }

  console.log("\n✨ Example completed!");
}

// Example with base64 string
async function exampleBase64Upload() {
  console.log("\n📦 Example: Upload from base64 string\n");

  const base64Image =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

  const filePath = generateFilePath("user-456", "base64-test.png");

  try {
    const publicUrl = await uploadFile(
      "User_Profile",
      filePath,
      base64Image,
      "image/png",
    );
    console.log("✅ Uploaded from base64!");
    console.log(`📍 URL: ${publicUrl}`);

    // Clean up
    await deleteFile("User_Profile", filePath);
  } catch (error) {
    console.error("❌ Error:", error);
  }
}

// Example with file size validation
async function exampleFileSizeValidation() {
  console.log("\n📦 Example: File size validation\n");

  // Create a large buffer (20MB for User_Profile - should fail)
  const largeBuffer = Buffer.alloc(20 * 1024 * 1024);

  const filePath = generateFilePath("user-789", "large-file.jpg");

  try {
    await uploadFile("User_Profile", filePath, largeBuffer, "image/jpeg");
    console.log("✅ Upload succeeded (unexpected)");
  } catch (error) {
    if (error instanceof Error) {
      console.log("✅ File size validation working!");
      console.log(`   Error: ${error.message}`);
    }
  }
}

// Example with invalid file type
async function exampleFileTypeValidation() {
  console.log("\n📦 Example: File type validation\n");

  const buffer = Buffer.from("test");
  const filePath = generateFilePath("user-999", "test.txt");

  try {
    await uploadFile("Product_Img", filePath, buffer, "text/plain");
    console.log("✅ Upload succeeded (unexpected)");
  } catch (error) {
    if (error instanceof Error) {
      console.log("✅ File type validation working!");
      console.log(`   Error: ${error.message}`);
    }
  }
}

// Run all examples
async function runAllExamples() {
  try {
    await exampleUsage();
    await exampleBase64Upload();
    await exampleFileSizeValidation();
    await exampleFileTypeValidation();
  } catch (error) {
    console.error("Failed to run examples:", error);
    process.exit(1);
  }
}

void runAllExamples();
