import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AlertCircle, CheckCircle, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";

import { requireAuth } from "@/lib/auth-guards";
import { client } from "@/utils/orpc";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/utils/error";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

export const Route = createFileRoute("/amiadmin")({
  component: RouteComponent,
  beforeLoad: async ({ context }) => {
    await requireAuth({ context });
  },
});

function RouteComponent() {
  const [reason, setReason] = useState("");

  // Check if user already has a request
  const { data: existingRequest, isLoading } = useQuery({
    queryKey: ["admin-request"],
    queryFn: async () => {
      return await client.admin.getMyAdminRequest();
    },
  });

  const requestAdminMutation = useMutation({
    mutationFn: async (reason: string) => {
      return await client.admin.requestAdminAccess({
        reason,
      });
    },
    onSuccess: () => {
      toast.success("Admin request submitted successfully!");
      setReason("");
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "submitting admin request"));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (reason.length < 20) {
      toast.error("Reason must be at least 20 characters");
      return;
    }

    requestAdminMutation.mutate(reason);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-2xl py-10">
        <Card>
          <CardContent className="py-10">
            <div className="flex justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-gray-900" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If user already has a request, show status
  if (existingRequest) {
    const statusConfig = {
      pending: {
        icon: Clock,
        color: "text-amber-600 bg-amber-50 border-amber-200",
        title: "Request Pending",
        description:
          "Your admin access request is pending approval. Please wait for an admin to review your request.",
        redirect: false,
      },
      approved: {
        icon: CheckCircle,
        color: "text-green-600 bg-green-50 border-green-200",
        title: "Request Approved",
        description:
          "Your admin access has been approved! You are now an admin.",
        redirect: true,
      },
      rejected: {
        icon: XCircle,
        color: "text-red-600 bg-red-50 border-red-200",
        title: "Request Rejected",
        description: `Your admin request was rejected. Reason: ${existingRequest.rejectionReason || "Not specified"}. You cannot submit another request.`,
        redirect: false,
      },
    };

    const config =
      statusConfig[existingRequest.status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <div className="container mx-auto max-w-2xl py-10">
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Admin Access Request</CardTitle>
            <CardDescription className="text-center">
              Request status for admin privileges
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert className={`${config.color} border`}>
              <Icon className="h-4 w-4" />
              <AlertDescription>
                <div className="font-semibold mb-1">{config.title}</div>
                <div className="text-sm">{config.description}</div>
                {existingRequest.reviewedBy && (
                  <div className="mt-2 text-xs opacity-75">
                    Reviewed by: {existingRequest.reviewer?.name || "Admin"} on{" "}
                    {new Date(existingRequest.reviewedAt!).toLocaleDateString()}
                  </div>
                )}
              </AlertDescription>
            </Alert>

            {config.redirect && (
              <div className="mt-6 text-center">
                <Link to="/iamadmin">
                  <Button>Go to Admin Dashboard</Button>
                </Link>
              </div>
            )}

            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Your Request:</h3>
              <p className="text-sm text-gray-700">{existingRequest.reason}</p>
              <p className="text-xs text-gray-500 mt-2">
                Submitted on{" "}
                {new Date(existingRequest.createdAt).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show request form
  return (
    <div className="container mx-auto max-w-2xl py-10">
      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle className="text-center">Request Admin Access</CardTitle>
            <CardDescription className="text-center">
              Submit a request to become an admin on GhorBazar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Only submit this request if you need administrative privileges
                to manage the platform. Your request will be reviewed by the
                main admin.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label htmlFor="reason">
                Reason for Admin Access <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="reason"
                placeholder="Explain why you need admin access (minimum 20 characters)..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={6}
                required
                minLength={20}
                maxLength={500}
                className="resize-none"
              />
              <p className="text-xs text-gray-500">
                {reason.length}/500 characters (minimum 20 required)
              </p>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Link to="/dashboard">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={reason.length < 20 || requestAdminMutation.isPending}
            >
              {requestAdminMutation.isPending
                ? "Submitting..."
                : "Submit Request"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
