import { createFileRoute } from "@tanstack/react-router";

import { requireVendor } from "@/lib/auth-guards";
import { client } from "@/utils/orpc";
import { useQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/vendor/dashboard")({
  component: VendorDashboard,
  beforeLoad: async () => {
    await requireVendor();
  },
});

function VendorDashboard() {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const { data: vendorProfile, isLoading } = useQuery({
    queryKey: ["vendor", "profile"],
    queryFn: async () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return await client.vendor.getProfile();
    },
  });

  if (isLoading) {
    return <div className="container mx-auto p-6">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Vendor Dashboard
        </h1>
        <p className="text-muted-foreground">
          {/* eslint-disable-next-line @typescript-eslint/no-unsafe-member-access */}
          Welcome back, {vendorProfile?.businessName}!
        </p>
      </div>

      {/* Verification Status Banner */}
      {/* eslint-disable-next-line @typescript-eslint/no-unsafe-member-access */}
      {vendorProfile?.verificationStatus === "pending" && (
        <div className="mb-6 rounded-lg border border-warning bg-warning/10 p-4">
          <div className="flex items-start gap-3">
            <svg
              className="h-5 w-5 text-warning mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div>
              <h3 className="font-medium text-foreground mb-1">
                Verification Pending
              </h3>
              <p className="text-sm text-muted-foreground">
                Your vendor account is under review. You&apos;ll be able to list
                products once your account is verified by our admin team.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Profile Summary Card */}
      <div className="grid gap-6">
        <div className="rounded-lg border bg-card p-6">
          <h2 className="text-xl font-semibold mb-4 text-card-foreground">
            Profile
          </h2>
          <dl className="space-y-4">
            <div>
              <dt className="text-sm font-medium text-muted-foreground mb-1">
                Business Name
              </dt>
              <dd className="text-base text-foreground">
                {/* eslint-disable-next-line @typescript-eslint/no-unsafe-member-access */}
                {vendorProfile?.businessName}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground mb-1">
                Role
              </dt>
              <dd>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                  vendor
                </span>
              </dd>
            </div>
          </dl>
        </div>

        {/* Business Information Card */}
        <div className="rounded-lg border bg-card p-6">
          <h2 className="text-xl font-semibold mb-4 text-card-foreground">
            Business Information
          </h2>
          <dl className="space-y-4">
            <div>
              <dt className="text-sm font-medium text-muted-foreground mb-1">
                Contact Phone
              </dt>
              <dd className="text-base text-foreground">
                {/* eslint-disable-next-line @typescript-eslint/no-unsafe-member-access */}
                {vendorProfile?.contactPhone}
              </dd>
            </div>
            {/* eslint-disable-next-line @typescript-eslint/no-unsafe-member-access */}
            {vendorProfile?.contactAddress && (
              <div>
                <dt className="text-sm font-medium text-muted-foreground mb-1">
                  Contact Address
                </dt>
                <dd className="text-base text-foreground">
                  {/* eslint-disable-next-line @typescript-eslint/no-unsafe-member-access */}
                  {vendorProfile.contactAddress}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-sm font-medium text-muted-foreground mb-1">
                Verification Status
              </dt>
              <dd>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    /* eslint-disable-next-line @typescript-eslint/no-unsafe-member-access */
                    vendorProfile?.verificationStatus === "verified"
                      ? "bg-success/10 text-success"
                      : "bg-warning/10 text-warning"
                  }`}
                >
                  {/* eslint-disable-next-line @typescript-eslint/no-unsafe-member-access */}
                  {vendorProfile?.verificationStatus === "verified"
                    ? "Verified"
                    : "Pending Verification"}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        {/* Placeholder for future features */}
        <div className="rounded-lg border bg-muted/30 p-8 text-center">
          <p className="text-muted-foreground">
            Product management and analytics coming soon...
          </p>
        </div>
      </div>
    </div>
  );
}
