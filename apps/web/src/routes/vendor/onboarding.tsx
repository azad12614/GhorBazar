import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { useEffect, useState } from "react";

import { authClient } from "@/lib/auth-client";
import { client } from "@/utils/orpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileUpload } from "@/components/shared/file-upload";

type UploadedFile = {
  base64: string;
  fileName: string;
  contentType: string;
};

// A function keeps the type from narrowing to null.
function noUploadedFile(): UploadedFile | null {
  return null;
}

export const Route = createFileRoute("/vendor/onboarding")({
  component: VendorOnboarding,
});

type OnboardingStep = "basic" | "business" | "documents";

function VendorOnboarding() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("basic");
  const [existingProfile, setExistingProfile] = useState<boolean>(false);

  // Override localStorage pendingRole with DB role if user already has a role assigned
  // This handles OAuth callback when user email already exists in DB with a role
  useEffect(() => {
    const userRole = session?.user?.role;
    if (userRole) {
      const pendingRole = localStorage.getItem("pendingRole");
      if (pendingRole && pendingRole !== userRole) {
        localStorage.setItem("pendingRole", userRole);
      }

      // CRITICAL: Redirect non-vendors who landed here via OAuth callback
      // This prevents buyers from accessing vendor onboarding page
      if (userRole !== "vendor") {
        toast.info("Redirecting to your dashboard...");
        void navigate({ to: "/dashboard" });
      }
    }
  }, [session?.user?.role, navigate]);

  // Check if vendor already has a profile
  useEffect(() => {
    const checkVendorProfile = async () => {
      const userRole = session?.user?.role;
      if (userRole === "vendor") {
        try {
          const profile = await client.vendor.getProfile();
          if (profile) {
            setExistingProfile(true);
          }
        } catch {
          setExistingProfile(false);
        }
      }
    };
    void checkVendorProfile();
  }, [session]);

  const form = useForm({
    defaultValues: {
      businessName: "",
      contactPhone: "",
      contactAddress: "",
      tradeLicenseUrl: "",
      tradeLicenseNumber: "",
      tradeLicenseData: noUploadedFile(),
      nidUrl: "",
      nidNumber: "",
      nidData: noUploadedFile(),
    },
    onSubmit: async ({ value }) => {
      if (!session?.user?.id) {
        toast.error("Session expired. Please login again.");
        return;
      }

      try {
        // Step 1: Create vendor profile only if it doesn't exist
        if (!existingProfile) {
          await client.vendor.completeOnboarding({
            userId: session.user.id,
            businessName: value.businessName,
            contactPhone: value.contactPhone,
            contactAddress: value.contactAddress || "",
          });
        }

        // Step 2: Upload documents if provided
        if (value.tradeLicenseData) {
          await client.vendor.uploadDocument({
            documentType: "trade_license",
            fileData: value.tradeLicenseData.base64,
            fileName: value.tradeLicenseData.fileName,
            contentType: value.tradeLicenseData.contentType,
            documentNumber: value.tradeLicenseNumber || undefined,
          });
        }

        if (value.nidData) {
          await client.vendor.uploadDocument({
            documentType: "nid",
            fileData: value.nidData.base64,
            fileName: value.nidData.fileName,
            contentType: value.nidData.contentType,
            documentNumber: value.nidNumber || undefined,
          });
        }

        // Clear pending role from localStorage
        localStorage.removeItem("pendingRole");

        toast.success(
          existingProfile
            ? "Documents uploaded successfully!"
            : "Vendor account setup complete! Your documents are under review.",
        );
        void navigate({ to: "/vendor/dashboard" });
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Failed to complete setup";
        toast.error(message);
      }
    },
    validators: {
      onSubmit: ({ value }) => {
        if (!value.businessName || value.businessName.length < 2) {
          return "Business name must be at least 2 characters";
        }
        // Use same regex as backend: /^\+?[\d\s\-()]+$/
        if (
          !value.contactPhone ||
          !/^\+?[\d\s\-()]+$/.test(value.contactPhone)
        ) {
          return "Invalid phone number format";
        }
        return undefined;
      },
    },
  });

  if (!session?.user) {
    return <div className="container mx-auto p-6">Loading...</div>;
  }

  const handleNext = () => {
    if (currentStep === "basic") {
      if (
        !form.state.values.businessName ||
        form.state.values.businessName.length < 2
      ) {
        toast.error("Please enter a valid business name");
        return;
      }
      setCurrentStep("business");
    } else if (currentStep === "business") {
      // Use same regex as backend: /^\+?[\d\s\-()]+$/
      if (
        !form.state.values.contactPhone ||
        !/^\+?[\d\s\-()]+$/.test(form.state.values.contactPhone)
      ) {
        toast.error("Please enter a valid phone number");
        return;
      }
      setCurrentStep("documents");
    }
  };

  const handleBack = () => {
    if (currentStep === "business") {
      setCurrentStep("basic");
    } else if (currentStep === "documents") {
      setCurrentStep("business");
    }
  };

  const renderStepIndicator = () => {
    const steps = [
      { id: "basic", label: "Basic Info" },
      { id: "business", label: "Business Info" },
      { id: "documents", label: "Documents" },
    ];

    return (
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-medium transition-colors ${
                    currentStep === step.id
                      ? "bg-gradient-hero text-white"
                      : index < steps.findIndex((s) => s.id === currentStep)
                        ? "bg-success/20 text-success"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {index < steps.findIndex((s) => s.id === currentStep) ? (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </div>
                <span className="text-xs mt-2 font-medium text-muted-foreground">
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-2 rounded-full transition-colors ${
                    index < steps.findIndex((s) => s.id === currentStep)
                      ? "bg-success"
                      : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-soft py-12 px-4">
      <div className="container mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2 tracking-tight">
            Complete Your Vendor Profile
          </h1>
          <p className="text-muted-foreground">
            Follow the steps below to set up your business account
          </p>
        </div>

        {renderStepIndicator()}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-6 bg-card p-8 rounded-2xl border border-border/50 shadow-lg"
        >
          {/* Step 1: Basic Information */}
          {currentStep === "basic" && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-foreground">
                Basic Information
              </h2>
              <form.Field name="businessName">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Business Name *</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      placeholder="Your business or shop name"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="h-10"
                    />
                    <p className="text-xs text-muted-foreground">
                      This name will be displayed to customers
                    </p>
                    {field.state.meta.errors.map((error, index) => (
                      <p key={index} className="text-sm text-destructive">
                        {typeof error === "string" ? error : String(error)}
                      </p>
                    ))}
                  </div>
                )}
              </form.Field>

              <div className="flex justify-end pt-4">
                <Button
                  type="button"
                  onClick={handleNext}
                  className="bg-gradient-hero hover:opacity-90 transition-opacity"
                >
                  Continue
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Business Information */}
          {currentStep === "business" && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-foreground">
                Business Information
              </h2>
              <form.Field name="contactPhone">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Contact Phone *</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="tel"
                      placeholder="01712345678"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="h-10"
                    />
                    <p className="text-xs text-muted-foreground">
                      Bangladesh phone number format: 01XXXXXXXXX
                    </p>
                    {field.state.meta.errors.map((error, index) => (
                      <p key={index} className="text-sm text-destructive">
                        {typeof error === "string" ? error : String(error)}
                      </p>
                    ))}
                  </div>
                )}
              </form.Field>

              <form.Field name="contactAddress">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Business Address</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      placeholder="Shop/office address"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="h-10"
                    />
                    <p className="text-xs text-muted-foreground">
                      Full address including area, city, and postal code
                    </p>
                  </div>
                )}
              </form.Field>

              <div className="flex justify-between pt-4">
                <Button type="button" variant="outline" onClick={handleBack}>
                  Back
                </Button>
                <Button
                  type="button"
                  onClick={handleNext}
                  className="bg-gradient-hero hover:opacity-90 transition-opacity"
                >
                  Continue
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Documents Upload */}
          {currentStep === "documents" && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-foreground">
                Verification Documents
              </h2>
              <p className="text-sm text-muted-foreground">
                Upload your business documents for verification. You can skip
                this step and upload later from your dashboard.
              </p>

              <form.Field name="tradeLicenseUrl">
                {(field) => (
                  <div className="space-y-2">
                    <FileUpload
                      label="Trade License"
                      accept=".pdf,application/pdf"
                      onUpload={(url, fileData) => {
                        field.handleChange(url);
                        if (fileData) {
                          form.setFieldValue("tradeLicenseData", fileData);
                        }
                      }}
                      currentUrl={field.state.value}
                    />
                    <form.Field name="tradeLicenseNumber">
                      {(licenseField) => (
                        <div className="mt-2">
                          <Label htmlFor={licenseField.name}>
                            License Number (Optional)
                          </Label>
                          <Input
                            id={licenseField.name}
                            name={licenseField.name}
                            placeholder="Enter trade license number"
                            value={licenseField.state.value}
                            onChange={(e) =>
                              licenseField.handleChange(e.target.value)
                            }
                            className="h-10"
                          />
                        </div>
                      )}
                    </form.Field>
                  </div>
                )}
              </form.Field>

              <form.Field name="nidUrl">
                {(field) => (
                  <div className="space-y-2">
                    <FileUpload
                      label="National ID (NID)"
                      accept=".pdf,application/pdf"
                      onUpload={(url, fileData) => {
                        field.handleChange(url);
                        if (fileData) {
                          form.setFieldValue("nidData", fileData);
                        }
                      }}
                      currentUrl={field.state.value}
                    />
                    <form.Field name="nidNumber">
                      {(nidField) => (
                        <div className="mt-2">
                          <Label htmlFor={nidField.name}>
                            NID Number (Optional)
                          </Label>
                          <Input
                            id={nidField.name}
                            name={nidField.name}
                            placeholder="Enter NID number"
                            value={nidField.state.value}
                            onChange={(e) =>
                              nidField.handleChange(e.target.value)
                            }
                            className="h-10"
                          />
                        </div>
                      )}
                    </form.Field>
                  </div>
                )}
              </form.Field>

              <div className="flex justify-between pt-4">
                <Button type="button" variant="outline" onClick={handleBack}>
                  Back
                </Button>
                <form.Subscribe>
                  {(state) => (
                    <div className="flex flex-col items-end gap-2">
                      {state.errors && state.errors.length > 0 && (
                        <p className="text-sm text-destructive">
                          {typeof state.errors[0] === "string"
                            ? state.errors[0]
                            : String(state.errors[0])}
                        </p>
                      )}
                      <Button
                        type="submit"
                        disabled={!state.canSubmit || state.isSubmitting}
                        className="bg-gradient-hero hover:opacity-90 transition-opacity"
                      >
                        {state.isSubmitting
                          ? "Submitting..."
                          : "Complete Setup"}
                      </Button>
                    </div>
                  )}
                </form.Subscribe>
              </div>
            </div>
          )}
        </form>

        {/* Info Banner */}
        <div className="mt-6 p-5 rounded-2xl bg-info/5 border border-info/20">
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-info/10 flex items-center justify-center flex-shrink-0">
              <svg
                className="w-4 h-4 text-info"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Note:</strong> Your account
              will be reviewed by our admin team after submission. You&apos;ll
              be able to list products once verified.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
