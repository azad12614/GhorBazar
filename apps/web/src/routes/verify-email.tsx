/* eslint-disable @typescript-eslint/prefer-nullish-coalescing, @typescript-eslint/no-misused-promises */
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useForm } from "@tanstack/react-form";
import z from "zod";
import { client } from "@/utils/orpc";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OTPInput } from "@/components/ui/otp-input";

export const Route = createFileRoute("/verify-email")({
  component: VerifyEmailPage,
  validateSearch: z.object({
    email: z.string().email().optional(),
  }),
});

function VerifyEmailPage() {
  const navigate = useNavigate();
  const { email: emailFromSearch } = Route.useSearch();
  const [resendCountdown, setResendCountdown] = useState(60);
  const [isResending, setIsResending] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<
    "input" | "success"
  >("input");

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
      await client.authOtp.sendVerificationOTP({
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
    defaultValues: { email: emailFromSearch || "", otp: "" },
    onSubmit: async ({ value }) => {
      try {
        await client.authOtp.verifyEmail({
          email: value.email,
          otp: value.otp,
        });

        setVerificationStatus("success");
        toast.success("Email verified successfully!");

        // Check if there's pending auth credentials (vendor signup)
        const pendingAuthStr = sessionStorage.getItem("pendingAuth");
        if (pendingAuthStr) {
          try {
            const { email, password } = JSON.parse(pendingAuthStr) as {
              email: string;
              password: string;
            };
            // Sign in automatically
            await authClient.signIn.email({
              email,
              password,
            });
            // Clear the stored credentials
            sessionStorage.removeItem("pendingAuth");
          } catch (signInError) {
            console.error("Auto sign-in failed:", signInError);
            // Continue anyway, user can sign in manually
          }
        }

        // Refresh the session to get updated emailVerified status
        await authClient.getSession();

        setTimeout(() => {
          void navigate({ to: "/" });
        }, 2000);
      } catch (error: unknown) {
        // Extract error message from ORPC error or generic error
        let errorMessage = "Failed to verify email. Please try again.";

        if (error && typeof error === "object") {
          // Try to extract message from various error formats
          if ("message" in error && typeof error.message === "string") {
            errorMessage = error.message;
          } else if (
            "error" in error &&
            error.error &&
            typeof error.error === "object" &&
            "message" in error.error
          ) {
            errorMessage = String(error.error.message);
          }
        }

        toast.error(errorMessage);
      }
    },
    validators: {
      onSubmit: z.object({
        email: z.string().email("Invalid email address"),
        otp: z.string().length(6, "OTP must be 6 digits"),
      }),
    },
  });

  if (verificationStatus === "success") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-soft p-6">
        <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 shadow-lg text-center">
          <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-full bg-success/10">
            <svg
              className="w-8 h-8 text-success"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-3 tracking-tight">
            Email Verified!
          </h1>
          <p className="text-muted-foreground mb-6">
            Your email has been successfully verified. You&apos;ll be redirected
            to the homepage shortly.
          </p>
          <Button
            className="w-full h-11 font-medium bg-gradient-hero hover:opacity-90 transition-opacity"
            onClick={() => void navigate({ to: "/" })}
          >
            Go to Homepage
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-soft p-6">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 shadow-lg">
        <div className="mb-8 text-center">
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
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2 tracking-tight">
            Verify Your Email
          </h1>
          <p className="text-muted-foreground text-sm">
            Enter the 6-digit code sent to your email address
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-6"
        >
          {!emailFromSearch && (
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

          <form.Subscribe>
            {(state) => (
              <Button
                type="submit"
                className="w-full h-11 font-medium bg-gradient-hero hover:opacity-90 transition-opacity"
                disabled={!state.canSubmit || state.isSubmitting}
              >
                {state.isSubmitting ? "Verifying..." : "Verify Email"}
              </Button>
            )}
          </form.Subscribe>
        </form>

        <div className="mt-6 text-center">
          <Button
            variant="link"
            onClick={() => void navigate({ to: "/" })}
            className="text-muted-foreground hover:text-foreground"
          >
            ← Back to Homepage
          </Button>
        </div>
      </div>
    </div>
  );
}
