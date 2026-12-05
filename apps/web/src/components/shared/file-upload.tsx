import { useState } from "react";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";

type FileUploadProps = {
  label: string;
  accept?: string;
  onUpload: (
    url: string,
    fileData?: {
      base64: string;
      fileName: string;
      contentType: string;
    },
  ) => void;
  currentUrl?: string;
  disabled?: boolean;
};

export function FileUpload({
  label,
  accept = "image/*,.pdf",
  onUpload,
  currentUrl,
  disabled,
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    setUploading(true);

    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result;
        if (typeof dataUrl !== "string") return;
        setPreview(dataUrl);

        // Pass both the data URL for preview and file metadata for upload
        onUpload(dataUrl, {
          base64: dataUrl,
          fileName: file.name,
          contentType: file.type,
        });

        toast.success("File ready to upload");
        setUploading(false);
      };
      reader.onerror = () => {
        toast.error("Failed to read file");
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error instanceof Error ? error : new Error(String(error)),
          "uploading your file",
        ),
      );
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-4">
        <input
          type="file"
          accept={accept}
          onChange={handleFileChange}
          disabled={uploading || disabled}
          className="hidden"
          id={`file-upload-${label.replace(/\s+/g, "-")}`}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            document
              .getElementById(`file-upload-${label.replace(/\s+/g, "-")}`)
              ?.click();
          }}
          disabled={uploading || disabled}
        >
          {uploading ? "Uploading..." : "Choose File"}
        </Button>
        {preview && (
          <div className="text-sm text-muted-foreground">
            {preview.startsWith("data:") ? (
              <span className="text-green-600">✓ File selected</span>
            ) : (
              <a
                href={preview}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                View uploaded file
              </a>
            )}
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Max file size: 5MB. Supported formats: {accept}
      </p>
    </div>
  );
}
