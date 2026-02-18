import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/utils/error";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

// Password validation schema matching auth system
const passwordChangeSchema = z
  .object({
    currentPassword: z
      .string({ error: "Current password is required" })
      .min(8, "Current password must be at least 8 characters"),
    newPassword: z
      .string({ error: "New password is required" })
      .min(8, "New password must be at least 8 characters")
      .max(100, "New password must be less than 100 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number",
      ),
    confirmPassword: z
      .string({ error: "Please confirm your password" })
      .min(8, "Password must be at least 8 characters"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

type PasswordChangeFormData = z.infer<typeof passwordChangeSchema>;

export function PasswordChangeForm() {
  const [formData, setFormData] = useState<PasswordChangeFormData>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: async (data: PasswordChangeFormData) => {
      const result = await authClient.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        revokeOtherSessions: false,
      });
      if (!result.data) {
        throw new Error(result.error?.message ?? "Failed to change password");
      }
      return result.data;
    },
    onSuccess: () => {
      toast.success("Password changed successfully");
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setErrors({});
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "changing your password"));
    },
  });

  const validateForm = (): boolean => {
    try {
      passwordChangeSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        const zodIssues = error.issues as {
          path: (string | number)[];
          message: string;
        }[];
        for (const issue of zodIssues) {
          const fieldName = issue.path[0];
          if (fieldName && typeof fieldName === "string") {
            fieldErrors[fieldName] = issue.message;
          }
        }
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      changePasswordMutation.mutate(formData);
    }
  };

  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return { strength: 0, label: "" };
    if (password.length < 8) return { strength: 1, label: "Too short" };

    let strength = 0;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    if (strength <= 2) return { strength: 2, label: "Weak" };
    if (strength <= 4) return { strength: 3, label: "Medium" };
    return { strength: 4, label: "Strong" };
  };

  const passwordStrength = getPasswordStrength(formData.newPassword);

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      {/* Current Password */}
      <div>
        <label className="text-sm font-medium text-foreground block mb-1">
          Current Password
        </label>
        <div className="relative">
          <input
            type={showPasswords.current ? "text" : "password"}
            value={formData.currentPassword}
            onChange={(e) => {
              setFormData({ ...formData, currentPassword: e.target.value });
              if (errors.currentPassword) {
                setErrors((prev) => {
                  const newErrors = { ...prev };
                  delete newErrors.currentPassword;
                  return newErrors;
                });
              }
            }}
            disabled={changePasswordMutation.isPending}
            className={`w-full h-8 px-2 pr-10 text-sm border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed ${
              errors.currentPassword ? "border-destructive" : "border-input"
            }`}
            required
          />
          <button
            type="button"
            onClick={() =>
              setShowPasswords({
                ...showPasswords,
                current: !showPasswords.current,
              })
            }
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
          >
            {showPasswords.current ? "Hide" : "Show"}
          </button>
        </div>
        {errors.currentPassword && (
          <p className="text-sm text-destructive mt-1">
            {errors.currentPassword}
          </p>
        )}
      </div>

      {/* New Password */}
      <div>
        <label className="text-sm font-medium text-foreground block mb-1">
          New Password
        </label>
        <div className="relative">
          <input
            type={showPasswords.new ? "text" : "password"}
            value={formData.newPassword}
            onChange={(e) => {
              setFormData({ ...formData, newPassword: e.target.value });
              if (errors.newPassword) {
                setErrors((prev) => {
                  const newErrors = { ...prev };
                  delete newErrors.newPassword;
                  return newErrors;
                });
              }
            }}
            onBlur={() => {
              // Validate on blur to show errors immediately
              if (formData.newPassword) {
                try {
                  passwordChangeSchema.shape.newPassword.parse(
                    formData.newPassword,
                  );
                } catch (error) {
                  if (error instanceof z.ZodError) {
                    const zodIssues = error.issues as { message: string }[];
                    if (zodIssues.length > 0 && zodIssues[0]) {
                      setErrors((prev) => ({
                        ...prev,
                        newPassword: zodIssues[0].message,
                      }));
                    }
                  }
                }
              }
            }}
            disabled={changePasswordMutation.isPending}
            className={`w-full h-8 px-2 pr-10 text-sm border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed ${
              errors.newPassword ? "border-destructive" : "border-input"
            }`}
            required
          />
          <button
            type="button"
            onClick={() =>
              setShowPasswords({ ...showPasswords, new: !showPasswords.new })
            }
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
          >
            {showPasswords.new ? "Hide" : "Show"}
          </button>
        </div>

        {/* Password Strength Indicator */}
        {formData.newPassword && (
          <div className="mt-2">
            <div className="flex gap-1 mb-1">
              {[1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    level <= passwordStrength.strength
                      ? passwordStrength.strength === 2
                        ? "bg-warning"
                        : passwordStrength.strength === 3
                          ? "bg-info"
                          : passwordStrength.strength === 4
                            ? "bg-success"
                            : "bg-destructive"
                      : "bg-muted"
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Password strength: {passwordStrength.label}
            </p>
          </div>
        )}

        {errors.newPassword && (
          <p className="text-sm text-destructive mt-1">{errors.newPassword}</p>
        )}
      </div>

      {/* Confirm Password */}
      <div>
        <label className="text-sm font-medium text-foreground block mb-1">
          Confirm New Password
        </label>
        <div className="relative">
          <input
            type={showPasswords.confirm ? "text" : "password"}
            value={formData.confirmPassword}
            onChange={(e) => {
              setFormData({ ...formData, confirmPassword: e.target.value });
              if (errors.confirmPassword) {
                setErrors((prev) => {
                  const newErrors = { ...prev };
                  delete newErrors.confirmPassword;
                  return newErrors;
                });
              }
            }}
            onBlur={() => {
              // Check if passwords match on blur
              if (
                formData.confirmPassword &&
                formData.newPassword !== formData.confirmPassword
              ) {
                setErrors((prev) => ({
                  ...prev,
                  confirmPassword: "Passwords don't match",
                }));
              }
            }}
            disabled={changePasswordMutation.isPending}
            className={`w-full h-8 px-2 pr-10 text-sm border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed ${
              errors.confirmPassword ? "border-destructive" : "border-input"
            }`}
            required
          />
          <button
            type="button"
            onClick={() =>
              setShowPasswords({
                ...showPasswords,
                confirm: !showPasswords.confirm,
              })
            }
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
          >
            {showPasswords.confirm ? "Hide" : "Show"}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-sm text-destructive mt-1">
            {errors.confirmPassword}
          </p>
        )}
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={changePasswordMutation.isPending}
          className="h-8 px-4 text-sm font-semibold bg-primary text-primary-foreground rounded hover:bg-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
        >
          {changePasswordMutation.isPending
            ? "Changing Password..."
            : "Change Password"}
        </button>
      </div>
    </form>
  );
}
