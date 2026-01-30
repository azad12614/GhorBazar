import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { env } from "@GhorBazar/env/web";

import { authClient } from "@/lib/auth-client";
import { client } from "@/utils/orpc";

import Loader from "./loader";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { PasswordInput } from "./ui/password-input";

export default function SignUpForm({
  onSwitchToSignIn,
}: {
  onSwitchToSignIn: () => void;
}) {
  const navigate = useNavigate({
    from: "/",
  });
  const { isPending } = authClient.useSession();
  const [role, setRole] = useState<"buyer" | "vendor">("buyer");

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
      name: "",
      acceptTerms: false,
      businessName: "",
      contactPhone: "",
      contactAddress: "",
    },
    onSubmit: async ({ value }) => {
      if (role === "vendor") {
        // Vendor registration flow
        try {
          await client.vendor.registerVendor({
            email: value.email,
            password: value.password,
            name: value.name,
            businessName: value.businessName,
            contactPhone: value.contactPhone,
            contactAddress: value.contactAddress,
          });

          // Store password temporarily for auto sign-in after verification
          sessionStorage.setItem(
            "pendingAuth",
            JSON.stringify({
              email: value.email,
              password: value.password,
            }),
          );

          // Redirect to email verification page
          void navigate({
            to: "/verify-email",
            search: { email: value.email },
          });
          toast.success(
            "Account created! Please check your email and verify to start selling.",
          );
        } catch (error: unknown) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Vendor registration failed. Please try again.";
          toast.error(errorMessage);
        }
      } else {
        // Buyer registration flow (existing)
        void authClient.signUp.email(
          {
            email: value.email,
            password: value.password,
            name: value.name,
          },
          {
            onSuccess: () => {
              void navigate({
                to: "/",
              });
              toast.success(
                "Welcome to GhorBazar! Your account has been created successfully.",
              );
            },
            onError: (error: unknown) => {
              const errorMessage =
                error &&
                typeof error === "object" &&
                "error" in error &&
                error.error &&
                typeof error.error === "object" &&
                "message" in error.error &&
                typeof error.error.message === "string"
                  ? error.error.message
                  : error &&
                      typeof error === "object" &&
                      "error" in error &&
                      error.error &&
                      typeof error.error === "object" &&
                      "statusText" in error.error &&
                      typeof error.error.statusText === "string"
                    ? error.error.statusText
                    : "Sign up failed. Please try again.";
              toast.error(errorMessage);
            },
          },
        );
      }
    },
    validators: {
      onSubmit: ({ value }) => {
        // Base validation for all users
        if (!value.name || value.name.length < 2) {
          return "Name must be at least 2 characters";
        }
        if (!value.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) {
          return "Invalid email address";
        }
        if (!value.password || value.password.length < 8) {
          return "Password must be at least 8 characters";
        }
        if (!/[A-Z]/.test(value.password)) {
          return "Password must contain at least one uppercase letter";
        }
        if (!/[a-z]/.test(value.password)) {
          return "Password must contain at least one lowercase letter";
        }
        if (!/[0-9]/.test(value.password)) {
          return "Password must contain at least one number";
        }
        if (!/[^A-Za-z0-9]/.test(value.password)) {
          return "Password must contain at least one special character";
        }
        if (!value.acceptTerms) {
          return "You must accept the terms and conditions";
        }

        // Additional validation for vendors
        if (role === "vendor") {
          if (!value.businessName || value.businessName.length < 2) {
            return "Business name must be at least 2 characters";
          }
          if (
            !value.contactPhone ||
            !/^\+?[\d\s\-()]+$/.test(value.contactPhone)
          ) {
            return "Invalid phone number format";
          }
        }

        return undefined;
      },
    },
  });

  if (isPending) {
    return <Loader />;
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 tracking-tight">
          Create Account
        </h1>
        <p className="text-muted-foreground">
          Join GhorBazar and start {role === "vendor" ? "selling" : "shopping"}
        </p>
      </div>

      {/* Role Toggle */}
      <div className="flex gap-2 p-1.5 bg-muted rounded-xl mb-6">
        <button
          type="button"
          onClick={() => setRole("buyer")}
          className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
            role === "buyer"
              ? "bg-white dark:bg-card text-foreground shadow-sm"
              : "bg-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          I&apos;m a Buyer
        </button>
        <button
          type="button"
          onClick={() => setRole("vendor")}
          className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
            role === "vendor"
              ? "bg-white dark:bg-card text-foreground shadow-sm"
              : "bg-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          I&apos;m a Vendor
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void form.handleSubmit();
        }}
        className="space-y-4"
      >
        <div>
          <form.Field
            name="name"
            validators={{
              onChange: ({ value }) => {
                if (!value || value.length < 2) {
                  return "Name must be at least 2 characters";
                }
                return undefined;
              },
            }}
          >
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Name</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  placeholder="Enter your full name"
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
          <form.Field
            name="email"
            validators={{
              onChange: ({ value }) => {
                if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                  return "Invalid email address";
                }
                return undefined;
              },
            }}
          >
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Email</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type="email"
                  placeholder="you@example.com"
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

        {/* Conditional Vendor Fields */}
        {role === "vendor" && (
          <>
            <div>
              <form.Field
                name="businessName"
                validators={{
                  onChange: ({ value }) => {
                    if (role === "vendor" && (!value || value.length < 2)) {
                      return "Business name must be at least 2 characters";
                    }
                    return undefined;
                  },
                }}
              >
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
              <form.Field
                name="contactPhone"
                validators={{
                  onChange: ({ value }) => {
                    if (
                      role === "vendor" &&
                      (!value || !/^\+?[\d\s\-()]+$/.test(value))
                    ) {
                      return "Invalid phone number format";
                    }
                    return undefined;
                  },
                }}
              >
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
                    <Label htmlFor={field.name}>
                      Contact Address (Optional)
                    </Label>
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
          </>
        )}

        <div>
          <form.Field
            name="password"
            validators={{
              onChange: ({ value }) => {
                if (!value || value.length < 8) {
                  return "Password must be at least 8 characters";
                }
                if (!/[A-Z]/.test(value)) {
                  return "Password must contain at least one uppercase letter";
                }
                if (!/[a-z]/.test(value)) {
                  return "Password must contain at least one lowercase letter";
                }
                if (!/[0-9]/.test(value)) {
                  return "Password must contain at least one number";
                }
                if (!/[^A-Za-z0-9]/.test(value)) {
                  return "Password must contain at least one special character";
                }
                return undefined;
              },
            }}
          >
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Password</Label>
                <PasswordInput
                  id={field.name}
                  name={field.name}
                  placeholder="Create a strong password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="h-10"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Must be 8+ characters with uppercase, lowercase, number, and
                  special character
                </p>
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
          <form.Field
            name="acceptTerms"
            validators={{
              onChange: ({ value }) => {
                if (!value) {
                  return "You must accept the terms and conditions";
                }
                return undefined;
              },
            }}
          >
            {(field) => (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    id={field.name}
                    type="checkbox"
                    checked={field.state.value}
                    onChange={(e) => field.handleChange(e.target.checked)}
                    className="h-4 w-4 rounded border-input"
                  />
                  <label htmlFor={field.name} className="text-sm">
                    I accept the{" "}
                    <a
                      href="/terms"
                      target="_blank"
                      className="text-link hover:text-link-hover underline"
                    >
                      terms and conditions
                    </a>
                  </label>
                </div>
                {field.state.meta.errors.map((error, index) => (
                  <p key={index} className="text-sm text-destructive">
                    {typeof error === "string" ? error : String(error)}
                  </p>
                ))}
              </div>
            )}
          </form.Field>
        </div>

        <form.Subscribe>
          {(state) => (
            <Button
              type="submit"
              className="w-full h-11 font-medium bg-gradient-hero hover:opacity-90 transition-opacity"
              disabled={!state.canSubmit || state.isSubmitting}
            >
              {state.isSubmitting ? "Creating Account..." : "Create Account"}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <div className="mt-6">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-3 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="w-full mt-4 h-11 font-medium hover:bg-secondary/50 transition-colors"
          onClick={() => {
            // Store role selection for post-OAuth handling
            localStorage.setItem("pendingRole", role);

            void authClient.signIn.social({
              provider: "google",
              callbackURL:
                role === "vendor"
                  ? `${String(env.VITE_WEB_URL)}/vendor/onboarding`
                  : String(env.VITE_WEB_URL),
            });
          }}
        >
          <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Continue with Google
        </Button>
      </div>

      <div className="mt-6 text-center">
        <span className="text-sm text-muted-foreground">
          Already have an account?{" "}
        </span>
        <Button
          variant="link"
          onClick={onSwitchToSignIn}
          className="text-link hover:text-link-hover p-0 h-auto font-medium"
        >
          Sign In
        </Button>
      </div>
    </div>
  );
}
