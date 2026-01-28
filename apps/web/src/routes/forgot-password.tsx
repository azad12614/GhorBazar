import { useForm } from "@tanstack/react-form";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import z from "zod";
import { client } from "@/utils/orpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [emailSent, setEmailSent] = useState(false);

  const form = useForm({
    defaultValues: { email: "" },
    onSubmit: async ({ value }) => {
      try {
        await client.authOtp.sendPasswordResetOTP({
          email: value.email,
        });

        setEmailSent(true);
        // Navigate to reset password page with email in state
        void navigate({
          to: "/reset-password",
          search: { email: value.email },
        });
        toast.success("Password reset OTP sent! Check your inbox.");
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to send reset OTP. Please try again.";
        toast.error(errorMessage);
      }
    },
    validators: {
      onSubmit: z.object({
        email: z.string().email("Invalid email address"),
      }),
    },
  });

  if (emailSent) {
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
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-3 tracking-tight">
            Check Your Email
          </h1>
          <p className="text-muted-foreground mb-6">
            We&apos;ve sent a password reset link to your email address. Please
            check your inbox and follow the instructions.
          </p>
          <div className="bg-muted/50 p-4 rounded-xl mb-6">
            <p className="text-sm text-muted-foreground">
              Didn&apos;t receive the email? Check your spam folder or try again
              in a few minutes.
            </p>
          </div>
          <Button
            variant="outline"
            className="w-full h-11 font-medium"
            onClick={() => void navigate({ to: "/login" })}
          >
            Back to Login
          </Button>
        </div>
      </div>
    );
  }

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
                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2 tracking-tight">
            Forgot Password?
          </h1>
          <p className="text-muted-foreground text-sm">
            Enter your email address and we&apos;ll send you a code to reset
            your password.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-6"
        >
          <form.Field name="email">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Email Address</Label>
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
                {state.isSubmitting ? "Sending..." : "Send Reset Code"}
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
