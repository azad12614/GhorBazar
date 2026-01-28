/* eslint-disable @typescript-eslint/prefer-nullish-coalescing, @typescript-eslint/no-misused-promises */
import { useForm } from "@tanstack/react-form";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import z from "zod";
import { client } from "@/utils/orpc";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { OTPInput } from "@/components/ui/otp-input";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/reset-password")({
  component: ResetPasswordPage,
  validateSearch: z.object({
    email: z.string().email().optional(),
  }),
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const { email } = Route.useSearch();
  const [resendCountdown, setResendCountdown] = useState(60);
  const [isResending, setIsResending] = useState(false);

  // Countdown timer for resend
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => {
        setResendCountdown(resendCountdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  const handleResendOTP = async () => {
    if (resendCountdown > 0 || !form.state.values.email) return;

    setIsResending(true);
    try {
      await client.authOtp.sendPasswordResetOTP({
        email: form.state.values.email,
      });
      toast.success("OTP resent successfully!");
      setResendCountdown(60); // Reset countdown
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to resend OTP. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsResending(false);
    }
  };

  const form = useForm({
    defaultValues: {
      email: email || "",
      otp: "",
      password: "",
      confirmPassword: "",
    },
    onSubmit: async ({ value }) => {
      try {
        await client.authOtp.resetPassword({
          email: value.email,
          otp: value.otp,
          newPassword: value.password,
        });

        toast.success(
          "Password reset successful! You can now sign in with your new password.",
        );
        void navigate({ to: "/login" });
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to reset password. OTP may be expired.";
        toast.error(errorMessage);
      }
    },
    validators: {
      onSubmit: z
        .object({
          email: z.string().email("Invalid email address"),
          otp: z.string().length(6, "OTP must be 6 digits"),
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-soft p-6">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 shadow-lg">
        <div className="mb-8">
          <div className="mb-4 inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10">
            <svg
              className="w-7 h-7 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2 tracking-tight">
            Reset Your Password
          </h1>
          <p className="text-muted-foreground text-sm">
            Enter the code sent to your email and choose a new password
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-6"
        >
          {!email && (
            <form.Field name="email">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={field.name}>Email Address</Label>
                  <input
                    id={field.name}
                    type="email"
                    placeholder="you@example.com"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="h-10 w-full rounded border border-input bg-transparent px-2.5 py-1 text-xs transition-colors focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 outline-none"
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
          )}

          <form.Field name="otp">
            {(field) => (
              <div className="space-y-3">
                <Label htmlFor={field.name}>Verification OTP</Label>
                <OTPInput
                  value={field.state.value}
                  onChange={(value) => field.handleChange(value)}
                  length={6}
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
                    className="text-sm text-destructive text-center"
                  >
                    {error && typeof error === "object" && "message" in error
                      ? String(error.message)
                      : String(error)}
                  </p>
                ))}
                <div className="text-center text-sm">
                  {resendCountdown > 0 ? (
                    <p className="text-muted-foreground">
                      Resend OTP in {resendCountdown}s
                    </p>
                  ) : (
                    <Button
                      type="button"
                      variant="link"
                      onClick={handleResendOTP}
                      disabled={isResending}
                      className="text-link hover:text-link-hover p-0 h-auto"
                    >
                      {isResending ? "Resending..." : "Resend OTP"}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </form.Field>

          <form.Field name="password">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>New Password</Label>
                <PasswordInput
                  id={field.name}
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
                <PasswordInput
                  id={field.name}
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
                className="w-full h-11 font-medium bg-gradient-hero hover:opacity-90 transition-opacity"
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
            className="text-muted-foreground hover:text-foreground"
          >
            ← Back to Login
          </Button>
        </div>
      </div>
    </div>
  );
}
