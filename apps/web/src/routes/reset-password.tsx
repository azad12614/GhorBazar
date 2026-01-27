import { useForm } from "@tanstack/react-form";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import z from "zod";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(window.location.search);
  const token = searchParams.get("token");

  const form = useForm({
    defaultValues: { password: "", confirmPassword: "" },
    onSubmit: ({ value }) => {
      if (!token) {
        toast.error("Invalid reset token");
        return;
      }

      void authClient.resetPassword(
        { newPassword: value.password, token },
        {
          onSuccess: () => {
            toast.success(
              "Password reset successful! You can now sign in with your new password.",
            );
            void navigate({ to: "/login" });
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
                : "Failed to reset password. Token may be expired.";
            toast.error(errorMessage);
          },
        },
      );
    },
    validators: {
      onSubmit: z
        .object({
          password: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .regex(
              /[A-Z]/,
              "Password must contain at least one uppercase letter",
            )
            .regex(
              /[a-z]/,
              "Password must contain at least one lowercase letter",
            )
            .regex(/[0-9]/, "Password must contain at least one number")
            .regex(
              /[^A-Za-z0-9]/,
              "Password must contain at least one special character",
            ),
          confirmPassword: z.string(),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: "Passwords don't match",
          path: ["confirmPassword"],
        }),
    },
  });

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md bg-card border border-border rounded-lg p-8 shadow-md text-center">
          <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10">
            <svg
              className="w-8 h-8 text-destructive"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-destructive mb-3">
            Invalid or Missing Token
          </h1>
          <p className="text-muted-foreground mb-6">
            The password reset link is invalid or has expired. Please request a
            new password reset link.
          </p>
          <Button
            className="w-full"
            onClick={() => void navigate({ to: "/forgot-password" })}
          >
            Request New Link
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <div className="w-full max-w-md bg-card border border-border rounded-lg p-8 shadow-md">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Reset Your Password
          </h1>
          <p className="text-muted-foreground">
            Choose a strong password for your account
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-6"
        >
          <form.Field name="password">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>New Password</Label>
                <Input
                  id={field.name}
                  type="password"
                  placeholder="Enter new password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="h-10"
                />
                <p className="text-xs text-muted-foreground">
                  Must be 8+ characters with uppercase, lowercase, number, and
                  special character
                </p>
                {field.state.meta.errors.map((error: unknown) => (
                  <p
                    key={
                      error &&
                      typeof error === "object" &&
                      "message" in error &&
                      typeof error.message === "string"
                        ? error.message
                        : String(error)
                    }
                    className="text-sm text-destructive"
                  >
                    {error && typeof error === "object" && "message" in error
                      ? String(error.message)
                      : String(error)}
                  </p>
                ))}
              </div>
            )}
          </form.Field>

          <form.Field name="confirmPassword">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Confirm New Password</Label>
                <Input
                  id={field.name}
                  type="password"
                  placeholder="Confirm your password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="h-10"
                />
                {field.state.meta.errors.map((error: unknown) => (
                  <p
                    key={
                      error &&
                      typeof error === "object" &&
                      "message" in error &&
                      typeof error.message === "string"
                        ? error.message
                        : String(error)
                    }
                    className="text-sm text-destructive"
                  >
                    {error && typeof error === "object" && "message" in error
                      ? String(error.message)
                      : String(error)}
                  </p>
                ))}
              </div>
            )}
          </form.Field>

          <form.Subscribe>
            {(state) => (
              <Button
                type="submit"
                className="w-full h-10"
                disabled={!state.canSubmit || state.isSubmitting}
              >
                {state.isSubmitting
                  ? "Resetting Password..."
                  : "Reset Password"}
              </Button>
            )}
          </form.Subscribe>
        </form>

        <div className="mt-6 text-center">
          <Button
            variant="link"
            onClick={() => void navigate({ to: "/login" })}
            className="text-link hover:text-link-hover"
          >
            Back to Login
          </Button>
        </div>
      </div>
    </div>
  );
}
