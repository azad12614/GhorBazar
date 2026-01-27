import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { useEffect } from "react";

import { authClient } from "@/lib/auth-client";
import { client } from "@/utils/orpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/vendor/onboarding")({
  component: VendorOnboarding,
});

function VendorOnboarding() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();

  // Redirect if already a vendor with profile
  useEffect(() => {
    const checkVendorProfile = async () => {
      const userRole = session?.user?.role;
      if (userRole === "vendor") {
        try {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          const profile = await client.vendor.getProfile();
          if (profile) {
            // Already has profile, redirect to dashboard
            void navigate({ to: "/vendor/dashboard" });
          }
        } catch {
          // No profile yet, continue with onboarding
        }
      }
    };
    void checkVendorProfile();
  }, [session, navigate]);

  const form = useForm({
    defaultValues: {
      businessName: "",
      contactPhone: "",
      contactAddress: "",
    },
    onSubmit: async ({ value }) => {
      if (!session?.user?.id) {
        toast.error("Session expired. Please login again.");
        return;
      }

      try {
        // Update user role to vendor and create profile
        await client.vendor.completeOnboarding({
          userId: session.user.id,
          businessName: value.businessName,
          contactPhone: value.contactPhone,
          contactAddress: value.contactAddress || "",
        });

        // Clear pending role from localStorage
        localStorage.removeItem("pendingRole");

        toast.success("Vendor account setup complete! Welcome to GhorBazar.");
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

  return (
    <div className="container mx-auto max-w-md py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Complete Your Vendor Profile
        </h1>
        <p className="text-muted-foreground">
          Tell us about your business to start selling on GhorBazar
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void form.handleSubmit();
        }}
        className="space-y-4"
      >
        <div>
          <form.Field name="businessName">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Business Name *</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  placeholder="Your business name"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="h-10"
                />
                {field.state.meta.errors.map((error, index) => (
                  <p key={index} className="text-sm text-destructive">
                    {typeof error === "string" ? error : String(error)}
                  </p>
                ))}
              </div>
            )}
          </form.Field>
        </div>

        <div>
          <form.Field name="contactPhone">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Contact Phone *</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type="tel"
                  placeholder="+880 1XXX-XXXXXX"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="h-10"
                />
                {field.state.meta.errors.map((error, index) => (
                  <p key={index} className="text-sm text-destructive">
                    {typeof error === "string" ? error : String(error)}
                  </p>
                ))}
              </div>
            )}
          </form.Field>
        </div>

        <div>
          <form.Field name="contactAddress">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Contact Address (Optional)</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  placeholder="Shop/office address"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="h-10"
                />
              </div>
            )}
          </form.Field>
        </div>

        <form.Subscribe>
          {(state) => (
            <Button
              type="submit"
              className="w-full h-10"
              disabled={!state.canSubmit || state.isSubmitting}
            >
              {state.isSubmitting ? "Setting up..." : "Complete Setup"}
            </Button>
          )}
        </form.Subscribe>
      </form>
    </div>
  );
}
