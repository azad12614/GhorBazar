import { useForm } from "@tanstack/react-form";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import z from "zod";
import { authClient } from "@/lib/auth-client";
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
    onSubmit: ({ value }) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      void authClient.forgetPassword(
        {
          email: value.email,
          redirectTo: window.location.origin + "/reset-password",
        },
        {
          onSuccess: () => {
            setEmailSent(true);
            toast.success("Password reset email sent! Check your inbox.");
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
                : "Failed to send reset email. Please try again.";
            toast.error(errorMessage);
          },
        },
      );
    },
    validators: {
      onSubmit: z.object({
        email: z.string().email("Invalid email address"),
      }),
    },
  });

  if (emailSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md bg-card border border-border rounded-lg p-8 shadow-md text-center">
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
          <h1 className="text-2xl font-bold text-foreground mb-3">
            Check Your Email
          </h1>
          <p className="text-muted-foreground mb-6">
            We&apos;ve sent a password reset link to your email address. Please
            check your inbox and follow the instructions.
          </p>
          <div className="bg-muted p-4 rounded-lg mb-6">
            <p className="text-sm text-muted-foreground">
              Didn&apos;t receive the email? Check your spam folder or try again
              in a few minutes.
            </p>
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => void navigate({ to: "/login" })}
          >
            Back to Login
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
            Forgot Password?
          </h1>
          <p className="text-muted-foreground">
            Enter your email address and we&apos;ll send you a link to reset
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
                className="w-full h-10"
                disabled={!state.canSubmit || state.isSubmitting}
              >
                {state.isSubmitting ? "Sending..." : "Send Reset Link"}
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
