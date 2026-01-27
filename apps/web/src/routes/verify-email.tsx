import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/verify-email")({
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"verifying" | "success" | "error">(
    "verifying",
  );
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      const searchParams = new URLSearchParams(window.location.search);
      const token = searchParams.get("token");

      if (!token) {
        setStatus("error");
        setErrorMessage("Invalid or missing verification token");
        return;
      }

      try {
        await authClient.verifyEmail({
          query: { token },
        });
        setStatus("success");
        toast.success("Email verified successfully!");
        setTimeout(() => {
          void navigate({ to: "/" });
        }, 2000);
      } catch (error: unknown) {
        setStatus("error");
        setErrorMessage(
          error &&
            typeof error === "object" &&
            "error" in error &&
            error.error &&
            typeof error.error === "object" &&
            "message" in error.error &&
            typeof error.error.message === "string"
            ? error.error.message
            : "Failed to verify email. The link may have expired.",
        );
        toast.error("Email verification failed");
      }
    };

    void verifyEmail();
  }, [navigate]);

  if (status === "verifying") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md bg-card border border-border rounded-lg p-8 shadow-md text-center">
          <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-3">
            Verifying Your Email
          </h1>
          <p className="text-muted-foreground">
            Please wait while we verify your email address...
          </p>
        </div>
      </div>
    );
  }

  if (status === "success") {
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
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-3">
            Email Verified!
          </h1>
          <p className="text-muted-foreground mb-6">
            Your email has been successfully verified. You&apos;ll be redirected
            to the homepage shortly.
          </p>
          <Button className="w-full" onClick={() => void navigate({ to: "/" })}>
            Go to Homepage
          </Button>
        </div>
      </div>
    );
  }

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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-destructive mb-3">
          Verification Failed
        </h1>
        <p className="text-muted-foreground mb-6">{errorMessage}</p>
        <div className="space-y-3">
          <Button
            className="w-full"
            onClick={() => void navigate({ to: "/login" })}
          >
            Back to Login
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => void navigate({ to: "/" })}
          >
            Go to Homepage
          </Button>
        </div>
      </div>
    </div>
  );
}
