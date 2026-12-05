import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/lib/auth-guards";
import { ProfileForm } from "@/components/account/profile-form";
import { PasswordChangeForm } from "@/components/account/password-change-form";
import { AddressManagement } from "@/components/account/address-management";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
  beforeLoad: async (opts) => {
    const session = await requireAuth({ context: opts.context });
    return { session };
  },
});

function SettingsPage() {
  const { session } = Route.useRouteContext();

  return (
    <div className="min-h-screen bg-gradient-soft">
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Account Settings
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your account preferences and profile information
          </p>
        </div>

        <div className="space-y-6">
          {/* Profile Information */}
          <div className="bg-card text-card-foreground border border-border rounded-2xl p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-foreground">
                Profile Information
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Update your account details and profile picture
              </p>
            </div>
            <ProfileForm />
          </div>

          {/* Password Change */}
          <div className="bg-card text-card-foreground border border-border rounded-2xl p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-foreground">
                Change Password
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Update your password to keep your account secure
              </p>
            </div>
            <PasswordChangeForm />
          </div>

          {/* Delivery Addresses */}
          <div className="bg-card text-card-foreground border border-border rounded-2xl p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-foreground">
                Delivery Addresses
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Manage your saved delivery addresses
              </p>
            </div>
            <AddressManagement />
          </div>

          {/* Account Information */}
          <div className="bg-card text-card-foreground border border-border rounded-2xl p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-foreground">
                Account Information
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="p-4 rounded-xl bg-muted/50">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  Account Created
                </p>
                <p className="text-sm font-medium text-foreground">
                  {session?.user && "createdAt" in session.user
                    ? new Date(session.user.createdAt).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        },
                      )
                    : "N/A"}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-muted/50">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  Last Login
                </p>
                <p className="text-sm font-medium text-foreground">
                  {session?.user && "updatedAt" in session.user
                    ? new Date(session.user.updatedAt).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )
                    : "N/A"}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-muted/50">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  Role
                </p>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
                  {session?.user && "role" in session.user
                    ? session.user.role!
                    : "buyer"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
