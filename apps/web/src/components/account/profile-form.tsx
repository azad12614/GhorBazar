import { getErrorMessage } from "@/utils/error";
import { client } from "@/utils/orpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

// Client-side validation schema matching API
const profileSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters")
    .trim(),
  phoneNumber: z
    .string()
    .regex(
      /^(\+?880|0)?1[3-9]\d{8}$/,
      "Invalid Bangladesh phone number (e.g., 01712345678 or +8801712345678)",
    )
    .optional()
    .or(z.literal("")),
  profilePicture: z
    .string()
    .refine(
      (val) => {
        if (!val || val === "") return true;
        // Accept data URIs (base64) or valid URLs
        return val.startsWith("data:") || /^https?:\/\/.+/.test(val);
      },
      { message: "Invalid image format" },
    )
    .optional()
    .or(z.literal("")),
});

interface ProfileFormData {
  name: string;
  phoneNumber: string;
  profilePicture: string;
}

// Helper to safely extract buyer profile data (handles both object and array types)
function getBuyerProfileData(buyerProfile: unknown): {
  phoneNumber?: string;
  profilePicture?: string;
} {
  if (!buyerProfile) return {};
  // Handle array case (take first item)
  if (Array.isArray(buyerProfile)) {
    const first = buyerProfile[0] as Record<string, unknown> | undefined;
    return {
      phoneNumber: (first?.phoneNumber as string) ?? undefined,
      profilePicture: (first?.profilePicture as string) ?? undefined,
    };
  }
  // Handle object case
  const profile = buyerProfile as Record<string, unknown>;
  return {
    phoneNumber: (profile.phoneNumber as string) ?? undefined,
    profilePicture: (profile.profilePicture as string) ?? undefined,
  };
}

export function ProfileForm() {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadingImage, setUploadingImage] = useState(false);

  // Store user edits separately from profile data
  const [editedData, setEditedData] = useState<ProfileFormData | null>(null);

  // Fetch profile data
  const { data: profile, isLoading } = useQuery({
    queryKey: ["buyer", "profile"],
    queryFn: async () => {
      const result = await client.buyer.getProfile();
      return result;
    },
  });

  // Compute form data: use edited values when editing, otherwise use profile
  const getProfileFormData = (): ProfileFormData => {
    if (!profile) {
      return { name: "", phoneNumber: "", profilePicture: "" };
    }
    const buyerData = getBuyerProfileData(profile.buyerProfile);

    // Debug: log profile data
    console.log("Profile data loaded:", {
      name: profile.name,
      phoneNumber: buyerData.phoneNumber,
      hasProfilePicture: !!buyerData.profilePicture,
    });

    return {
      name: profile.name ?? "",
      phoneNumber: buyerData.phoneNumber ?? "",
      profilePicture: buyerData.profilePicture ?? "",
    };
  };

  // Current form data: edited data if editing, otherwise from profile
  const formData = editedData ?? getProfileFormData();

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      console.log(
        "[Profile Update] Starting, has image:",
        !!data.profilePicture,
      );

      await client.buyer.updateProfile({
        name: data.name,
        phoneNumber: data.phoneNumber || undefined,
        profilePicture: data.profilePicture || "",
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["buyer", "profile"] });
      // Invalidate Better Auth session to update navbar avatar
      void queryClient.invalidateQueries({ queryKey: ["$session"] });
      toast.success("Profile updated successfully");
      setIsEditing(false);
      setEditedData(null); // Clear edited data, will use fresh profile data
      setErrors({});
    },
    onError: (error: Error) => {
      console.error("[Profile Update Error]", error);
      toast.error(getErrorMessage(error, "updating your profile"));

      if (error.message?.includes("upload")) {
        toast.error(
          "Profile picture upload failed. Please try a smaller image.",
        );
      }
    },
  });

  const validateForm = (): boolean => {
    try {
      profileSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        const zodIssues = error.issues as {
          path: (string | number)[];
          message: string;
        }[];
        for (const issue of zodIssues) {
          const fieldName = issue.path[0];
          if (fieldName && typeof fieldName === "string") {
            fieldErrors[fieldName] = issue.message;
          }
        }
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Only submit when in editing mode
    if (!isEditing) return;
    if (validateForm()) {
      updateProfileMutation.mutate(formData);
    }
  };

  const handleCancel = () => {
    // Clear edited data to reset to profile values
    setEditedData(null);
    setIsEditing(false);
    setErrors({});
  };

  const handleStartEditing = (e?: React.MouseEvent<HTMLButtonElement>) => {
    // Prevent any default behavior
    e?.preventDefault();
    e?.stopPropagation();
    // Initialize edited data with current profile values when starting to edit
    setEditedData(getProfileFormData());
    setIsEditing(true);
  };

  const handleFieldChange = (field: keyof ProfileFormData, value: string) => {
    setEditedData((prev) => {
      const current = prev ?? getProfileFormData();
      return { ...current, [field]: value };
    });
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Handle file upload for profile picture
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    setUploadingImage(true);
    // Convert to base64 for now (in production, upload to cloud storage)
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      handleFieldChange("profilePicture", base64String);
      toast.success("Image uploaded successfully");
      setUploadingImage(false);
    };
    reader.onerror = () => {
      toast.error("Failed to read image file");
      setUploadingImage(false);
    };
    reader.readAsDataURL(file);
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-muted rounded w-3/4"></div>
        <div className="h-8 bg-muted rounded w-full"></div>
        <div className="h-8 bg-muted rounded w-1/2"></div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Edit Mode Indicator */}
      {isEditing && (
        <div className="bg-primary/10 border border-primary/20 rounded p-2 text-sm text-primary">
          ✏️ Editing mode - Make your changes and click &quot;Save Changes&quot;
        </div>
      )}

      {/* Profile Picture */}
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-border">
          {formData.profilePicture ? (
            <img
              src={formData.profilePicture}
              alt="Profile"
              className="w-full h-full object-cover"
              onError={(e) => {
                console.error(
                  "Failed to load profile picture:",
                  formData.profilePicture,
                );
                // Hide broken image and show fallback
                e.currentTarget.style.display = "none";
              }}
            />
          ) : null}
          {!formData.profilePicture && (
            <span className="text-2xl font-semibold text-muted-foreground">
              {formData.name.charAt(0).toUpperCase() || "U"}
            </span>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <label className="text-sm font-medium text-foreground block">
            Profile Picture
          </label>
          {isEditing ? (
            <>
              <div className="flex gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleFileUpload(e)}
                  disabled={updateProfileMutation.isPending || uploadingImage}
                  className="hidden"
                  id="profile-picture-upload"
                />
                <label
                  htmlFor="profile-picture-upload"
                  className={`h-8 px-3 text-sm font-medium border border-input rounded bg-background text-foreground hover:bg-muted cursor-pointer inline-flex items-center justify-center transition-colors ${
                    updateProfileMutation.isPending || uploadingImage
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                >
                  {uploadingImage ? "Uploading..." : "Choose File"}
                </label>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    handleFieldChange("profilePicture", "");
                  }}
                  disabled={
                    !formData.profilePicture || updateProfileMutation.isPending
                  }
                  className="h-8 px-3 text-sm font-medium border border-input rounded bg-background text-destructive hover:bg-destructive/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Remove
                </button>
              </div>
              {errors.profilePicture && (
                <p className="text-sm text-destructive">
                  {errors.profilePicture}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Upload an image (max 5MB, JPG/PNG)
              </p>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              Click &quot;Edit Profile&quot; to upload or change your profile
              picture
            </p>
          )}
        </div>
      </div>

      {/* Name */}
      <div>
        <label className="text-sm font-medium text-foreground block mb-1">
          Name <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => handleFieldChange("name", e.target.value)}
          disabled={!isEditing || updateProfileMutation.isPending}
          className={`w-full h-8 px-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-ring ${
            isEditing
              ? "bg-background text-foreground"
              : "bg-muted text-foreground cursor-default"
          } ${errors.name ? "border-destructive" : "border-input"}`}
          required
        />
        {errors.name && (
          <p className="text-sm text-destructive mt-1">{errors.name}</p>
        )}
      </div>

      {/* Email (Read-only) */}
      <div>
        <label className="text-sm font-medium text-foreground block mb-1">
          Email
        </label>
        <input
          type="email"
          value={profile?.email ?? ""}
          disabled
          className="w-full h-8 px-2 text-sm border border-input rounded bg-muted text-muted-foreground cursor-not-allowed"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Email cannot be changed
        </p>
      </div>

      {/* Phone Number */}
      <div>
        <label className="text-sm font-medium text-foreground block mb-1">
          Phone Number
        </label>
        <input
          type="tel"
          value={formData.phoneNumber}
          onChange={(e) => handleFieldChange("phoneNumber", e.target.value)}
          disabled={!isEditing || updateProfileMutation.isPending}
          className={`w-full h-8 px-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-ring ${
            isEditing
              ? "bg-background text-foreground"
              : "bg-muted text-foreground cursor-default"
          } ${errors.phoneNumber ? "border-destructive" : "border-input"}`}
          placeholder={isEditing ? "01712345678 or +8801712345678" : ""}
        />
        {errors.phoneNumber ? (
          <p className="text-sm text-destructive mt-1">{errors.phoneNumber}</p>
        ) : (
          <p className="text-xs text-muted-foreground mt-1">
            {isEditing
              ? "Optional: Accepts 01XXXXXXXXX or +8801XXXXXXXXX format"
              : formData.phoneNumber
                ? ""
                : "No phone number set"}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        {!isEditing ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              handleStartEditing(e);
            }}
            className="h-8 px-4 text-sm font-semibold bg-primary text-primary-foreground rounded hover:bg-primary/80 transition-opacity"
          >
            Edit Profile
          </button>
        ) : (
          <>
            <button
              type="submit"
              disabled={updateProfileMutation.isPending || uploadingImage}
              className="h-8 px-4 text-sm font-semibold bg-primary text-primary-foreground rounded hover:bg-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              {uploadingImage
                ? "Uploading image..."
                : updateProfileMutation.isPending
                  ? "Saving..."
                  : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                handleCancel();
              }}
              disabled={updateProfileMutation.isPending}
              className="h-8 px-4 text-sm font-semibold bg-background border border-border text-foreground rounded hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </form>
  );
}
