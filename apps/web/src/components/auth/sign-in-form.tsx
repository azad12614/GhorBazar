import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { env } from "@GhorBazar/env/web";

import { authClient } from "@/lib/auth-client";
import { clearGuestCart, getGuestCart } from "@/utils/guest-cart";
import { client } from "@/utils/orpc";

import Loader from "../shared/loader";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { PasswordInput } from "../ui/password-input";

interface AuthError {
  error?: {
    message?: string;
    statusText?: string;
  };
}

export default function SignInForm({
  onSwitchToSignUp,
}: {
  onSwitchToSignUp: () => void;
}) {
  const navigate = useNavigate({
    from: "/",
  });
  const { isPending } = authClient.useSession();

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
    onSubmit: async ({ value }) => {
      await authClient.signIn.email(
        {
          email: value.email,
          password: value.password,
          rememberMe: value.rememberMe,
        },
        {
          onSuccess: async () => {
            // Merge guest cart if exists
            const guestCart = getGuestCart();
            if (guestCart.length > 0) {
              try {
                await client.cart.mergeGuestCart({
                  guestCartItems: guestCart.map((item) => ({
                    productId: item.productId,
                    quantity: item.quantity,
                  })),
                });
                clearGuestCart(); // Clear guest cart after merge
              } catch (error) {
                console.error("Error merging guest cart:", error);
                // Don't block login if cart merge fails
              }
            }

            // Fetch session to get user role
            const { data: session } = await authClient.getSession();

            // Role-based redirect
            const userRole = session?.user?.role;
            let redirectTo = "/dashboard"; // Default for buyers

            if (userRole === "admin") {
              redirectTo = "/iamadmin";
            } else if (userRole === "vendor") {
              redirectTo = "/vendor/dashboard";
            }

            void navigate({ to: redirectTo });
            toast.success("Welcome back!");
          },
          onError: (error: AuthError) => {
            const errorMessage =
              error.error?.message ??
              error.error?.statusText ??
              "Sign in failed. Please check your credentials.";
            toast.error(errorMessage);
          },
        },
      );
    },
    validators: {
      onSubmit: ({ value }) => {
        if (!value.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) {
          return "Invalid email address";
        }
        if (!value.password || value.password.length < 8) {
          return "Password must be at least 8 characters";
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
      <div className="mb-10 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-hero mb-4 shadow-lg">
          <svg
            className="w-8 h-8 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-3 tracking-tight">
          Welcome Back
        </h1>
        <p className="text-muted-foreground text-base">
          Sign in to your GhorBazar account
        </p>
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
            name="email"
            validators={{
              onBlur: ({ value }) => {
                if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                  return "Invalid email address";
                }
                return undefined;
              },
            }}
          >
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name} className="text-sm font-semibold">
                  Email
                </Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type="email"
                  placeholder="you@example.com"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="h-12 px-4 rounded-xl border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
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
            name="password"
            validators={{
              onBlur: ({ value }) => {
                if (!value || value.length < 8) {
                  return "Password must be at least 8 characters";
                }
                return undefined;
              },
            }}
          >
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name} className="text-sm font-semibold">
                  Password
                </Label>
                <PasswordInput
                  id={field.name}
                  name={field.name}
                  placeholder="Enter your password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="h-12 px-4 rounded-xl border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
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

        <div className="flex items-center justify-between py-2">
          <form.Field name="rememberMe">
            {(field) => (
              <div className="flex items-center space-x-2">
                <input
                  id={field.name}
                  type="checkbox"
                  checked={field.state.value}
                  onChange={(e) => field.handleChange(e.target.checked)}
                  className="h-4 w-4 rounded border-input text-primary focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
                />
                <label
                  htmlFor={field.name}
                  className="text-sm font-medium text-foreground cursor-pointer select-none"
                >
                  Remember me for 30 days
                </label>
              </div>
            )}
          </form.Field>
          <a
            href="/forgot-password"
            className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
          >
            Forgot password?
          </a>
        </div>

        <form.Subscribe>
          {(state) => (
            <Button
              type="submit"
              className="w-full h-13 rounded-xl font-semibold text-base bg-gradient-hero hover:opacity-90 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
              disabled={!state.canSubmit || state.isSubmitting}
            >
              {state.isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Signing In...</span>
                </div>
              ) : (
                "Sign In"
              )}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <div className="mt-8">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t-2 border-border" />
          </div>
          <div className="relative flex justify-center text-sm font-medium">
            <span className="bg-background px-4 text-muted-foreground">
              OR CONTINUE WITH
            </span>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="w-full mt-6 h-13 rounded-xl font-semibold text-base border-2 hover:bg-secondary/50 hover:border-primary/50 transition-all duration-200"
          onClick={() => {
            void authClient.signIn.social({
              provider: "google",
              callbackURL: String(env.VITE_WEB_URL),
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

      <div className="mt-8 text-center">
        <span className="text-sm text-muted-foreground font-medium">
          Need an account?{" "}
        </span>
        <Button
          variant="link"
          onClick={onSwitchToSignUp}
          className="text-primary hover:text-primary/80 p-0 h-auto font-semibold transition-colors"
        >
          Sign Up
        </Button>
      </div>
    </div>
  );
}
