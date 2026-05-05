import { createFileRoute, Link } from "@tanstack/react-router";

import { requireVendor } from "@/lib/auth-guards";
import { client } from "@/utils/orpc";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const Route = createFileRoute("/vendor/dashboard")({
  component: VendorDashboard,
  beforeLoad: async (opts) => {
    await requireVendor({ context: opts.context });
  },
});

function VendorDashboard() {
  const { data: vendorProfile, isLoading } = useQuery({
    queryKey: ["vendor", "profile"],
    queryFn: async () => {
      return await client.vendor.getProfile();
    },
  });

  const { data: documents } = useQuery({
    queryKey: ["vendor", "documents"],
    queryFn: async () => {
      return await client.vendor.getDocuments();
    },
  });

  const { data: productCount } = useQuery({
    queryKey: ["vendor", "productCount"],
    queryFn: async () => {
      return await client.vendor.getProductCount();
    },
  });

  const { data: totalOrdersData } = useQuery({
    queryKey: ["vendor", "orders", "total"],
    queryFn: async () => {
      return await client.vendor.getOrders({ page: 1, limit: 1 });
    },
  });

  const { data: pendingOrdersData } = useQuery({
    queryKey: ["vendor", "orders", "pending"],
    queryFn: async () => {
      return await client.vendor.getOrders({
        page: 1,
        limit: 1,
        status: "payment_confirmed",
      });
    },
  });

  const { data: revenueData } = useQuery({
    queryKey: ["vendor", "revenue"],
    queryFn: async () => {
      return await client.vendor.getRevenue();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-soft">
        <div className="container mx-auto p-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-muted-foreground">Loading dashboard...</div>
          </div>
        </div>
      </div>
    );
  }

  const isVerified = vendorProfile?.verificationStatus === "approved";
  const isPending = vendorProfile?.verificationStatus === "pending";
  const isRejected = vendorProfile?.verificationStatus === "rejected";
  const isSuspended = vendorProfile?.verificationStatus === "suspended";

  return (
    <div className="min-h-screen bg-gradient-soft">
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header with gradient accent */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2 tracking-tight">
            Vendor Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome back,{" "}
            <span className="text-foreground font-medium">
              {vendorProfile?.businessName}
            </span>
            !
          </p>
        </div>

        {/* Verification Status Banners */}
        {isPending && (
          <div className="mb-6 rounded-2xl border border-warning/30 bg-warning/5 p-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center flex-shrink-0">
                <svg
                  className="h-5 w-5 text-warning"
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
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-1">
                  Verification Pending
                </h3>
                <p className="text-sm text-muted-foreground">
                  Your documents are under review by our admin team. You&apos;ll
                  be notified once your account is verified.
                </p>
                {documents?.length === 0 && (
                  <p className="text-sm text-muted-foreground mt-2">
                    👉 Upload your verification documents to speed up the
                    process!
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                <svg
                  className="h-5 w-5 text-destructive"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-1">
                  Verification Rejected
                </h3>
                <p className="text-sm text-muted-foreground">
                  Your vendor account verification was rejected. Please contact
                  support for more information.
                </p>
              </div>
            </div>
          </div>
        )}

        {isSuspended && (
          <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                <svg
                  className="h-5 w-5 text-destructive"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-1">
                  Account Suspended
                </h3>
                <p className="text-sm text-muted-foreground">
                  Your account has been suspended. Your products are no longer
                  visible to buyers. Please contact support for more
                  information.
                </p>
              </div>
            </div>
          </div>
        )}

        {isVerified && (
          <div className="mb-6 rounded-2xl border border-success/30 bg-success/5 p-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                <svg
                  className="h-5 w-5 text-success"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-1">
                  Account Verified ✓
                </h3>
                <p className="text-sm text-muted-foreground">
                  Your vendor account is verified and ready! You can now list
                  products and start selling.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Metrics Overview */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs uppercase tracking-wider">
                Total Products
              </CardDescription>
              <CardTitle className="text-3xl font-bold">
                {productCount?.count ?? 0}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {productCount?.count && productCount.count > 0 ? (
                  <Link
                    to="/vendor/products"
                    className="text-primary hover:underline"
                  >
                    View all products →
                  </Link>
                ) : (
                  "No products listed yet"
                )}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs uppercase tracking-wider">
                Total Orders
              </CardDescription>
              <CardTitle className="text-3xl font-bold">
                {totalOrdersData?.pagination?.totalCount ?? 0}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {totalOrdersData?.pagination?.totalCount ? (
                  <Link
                    to="/vendor/orders"
                    className="text-primary hover:underline"
                  >
                    View all orders →
                  </Link>
                ) : (
                  "No orders received yet"
                )}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs uppercase tracking-wider">
                Revenue
              </CardDescription>
              <CardTitle className="text-3xl font-bold">
                ৳{Number(revenueData?.monthlyRevenue || 0).toLocaleString()}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                This month ({revenueData?.deliveredOrderCount || 0} delivered)
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs uppercase tracking-wider">
                Pending Orders
              </CardDescription>
              <CardTitle className="text-3xl font-bold">
                {pendingOrdersData?.pagination?.totalCount ?? 0}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {pendingOrdersData?.pagination?.totalCount
                  ? "Orders awaiting your action"
                  : "No pending orders"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-6 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <CardDescription>
              Manage your business quickly with these shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {isVerified ? (
                <Button
                  className="h-auto py-4 flex flex-col items-center gap-2 bg-gradient-hero hover:opacity-90 transition-opacity"
                  render={
                    <Link
                      to="/vendor/products/add"
                      className="w-full h-full flex flex-col text-center items-center justify-center gap-2"
                    />
                  }
                >
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  <span>Add New Product</span>
                </Button>
              ) : (
                <Button
                  className="h-auto py-4 flex flex-col items-center gap-2 bg-gradient-hero hover:opacity-90 transition-opacity"
                  disabled
                  title="Your account must be verified before you can add products"
                >
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  <span>Add New Product</span>
                </Button>
              )}

              {isVerified ? (
                <Button
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  variant="outline"
                  render={
                    <Link
                      to="/vendor/products"
                      className="w-full h-full flex flex-col text-center items-center justify-center gap-2"
                    />
                  }
                >
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                  <span>View Products</span>
                </Button>
              ) : (
                <Button
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  variant="outline"
                  disabled
                >
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                  <span>View Products</span>
                </Button>
              )}

              <Button
                className="h-auto py-4 flex flex-col items-center gap-2"
                variant="outline"
                render={
                  <Link
                    to="/vendor/orders"
                    className="w-full h-full flex flex-col text-center items-center justify-center gap-2"
                  />
                }
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                <span>View Orders</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Profile Summary Card */}
          <Card>
            <CardHeader>
              <CardTitle>Business Profile</CardTitle>
              <CardDescription>Your business information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <dt className="text-sm font-medium text-muted-foreground mb-1">
                  Business Name
                </dt>
                <dd className="text-base text-foreground">
                  {vendorProfile?.businessName}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground mb-1">
                  Contact Phone
                </dt>
                <dd className="text-base text-foreground">
                  {vendorProfile?.contactPhone}
                </dd>
              </div>
              {vendorProfile?.contactAddress && (
                <div>
                  <dt className="text-sm font-medium text-muted-foreground mb-1">
                    Address
                  </dt>
                  <dd className="text-base text-foreground">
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
                      isVerified
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
                        : isPending
                          ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100"
                          : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
                    }`}
                  >
                    {vendorProfile?.verificationStatus}
                  </span>
                </dd>
              </div>
            </CardContent>
          </Card>

          {/* Documents Card */}
          <Card>
            <CardHeader>
              <CardTitle>Verification Documents</CardTitle>
              <CardDescription>
                Upload documents for account verification
              </CardDescription>
            </CardHeader>
            <CardContent>
              {documents && documents.length > 0 ? (
                <div className="space-y-3">
                  {documents.map((doc: (typeof documents)[number]) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 rounded-lg border bg-muted/50"
                    >
                      <div>
                        <p className="text-sm font-medium capitalize">
                          {doc.documentType.replace("_", " ")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {doc.documentNumber || "No number provided"}
                        </p>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          doc.verificationStatus === "approved"
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
                            : doc.verificationStatus === "pending"
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100"
                              : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
                        }`}
                      >
                        {doc.verificationStatus}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <svg
                    className="mx-auto h-12 w-12 text-muted-foreground/50"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <p className="mt-2 text-sm text-muted-foreground">
                    No documents uploaded yet
                  </p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    render={<Link to="/vendor/onboarding" />}
                  >
                    Upload Documents
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
