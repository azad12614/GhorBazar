import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/utils/orpc";
import { toast } from "sonner";
import { bangladeshDistricts } from "@/lib/districts";

interface Address {
  id: string;
  label: string;
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  district: string;
  postalCode?: string | null;
  isDefault: boolean;
}

interface AddressFormModalProps {
  address: Address | null;
  onClose: () => void;
}

export function AddressFormModal({ address, onClose }: AddressFormModalProps) {
  const queryClient = useQueryClient();
  const isEditing = !!address;

  const [formData, setFormData] = useState({
    label: address?.label ?? "",
    fullName: address?.fullName ?? "",
    phoneNumber: address?.phoneNumber ?? "",
    addressLine1: address?.addressLine1 ?? "",
    addressLine2: address?.addressLine2 ?? "",
    city: address?.city ?? "",
    district: address?.district ?? "",
    postalCode: address?.postalCode ?? "",
    isDefault: address?.isDefault ?? false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Create address mutation
  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      await client.buyer.addresses.create(data);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["buyer-profile"] });
      toast.success("Address added successfully");
      onClose();
    },
    onError: (error: Error) => {
      toast.error(error.message ?? "Failed to add address");
    },
  });

  // Update address mutation
  const updateMutation = useMutation({
    mutationFn: async (data: typeof formData & { addressId: string }) => {
      await client.buyer.addresses.update(data);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["buyer-profile"] });
      toast.success("Address updated successfully");
      onClose();
    },
    onError: (error: Error) => {
      toast.error(error.message ?? "Failed to update address");
    },
  });

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.label.trim()) {
      newErrors.label = "Label is required";
    }

    if (formData.fullName.length < 2) {
      newErrors.fullName = "Full name must be at least 2 characters";
    }

    if (!/^01[3-9]\d{8}$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber =
        "Invalid Bangladesh phone number (e.g., 01712345678)";
    }

    if (formData.addressLine1.length < 5) {
      newErrors.addressLine1 = "Address must be at least 5 characters";
    }

    if (!formData.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!formData.district) {
      newErrors.district = "District is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (isEditing && address) {
      updateMutation.mutate({
        ...formData,
        addressId: address.id,
      });
    } else {
      createMutation.mutate(formData);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border p-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-foreground">
            {isEditing ? "Edit Address" : "Add New Address"}
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <svg
              className="w-5 h-5"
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
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Label */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">
              Label <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={formData.label}
              onChange={(e) =>
                setFormData({ ...formData, label: e.target.value })
              }
              placeholder="e.g., Home, Office, Apartment"
              className={`w-full h-8 px-2 text-sm border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring ${
                errors.label ? "border-destructive" : "border-input"
              }`}
            />
            {errors.label && (
              <p className="text-sm text-destructive mt-1">{errors.label}</p>
            )}
          </div>

          {/* Full Name */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">
              Full Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) =>
                setFormData({ ...formData, fullName: e.target.value })
              }
              placeholder="Recipient's full name"
              className={`w-full h-8 px-2 text-sm border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring ${
                errors.fullName ? "border-destructive" : "border-input"
              }`}
            />
            {errors.fullName && (
              <p className="text-sm text-destructive mt-1">{errors.fullName}</p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">
              Phone Number <span className="text-destructive">*</span>
            </label>
            <input
              type="tel"
              value={formData.phoneNumber}
              onChange={(e) =>
                setFormData({ ...formData, phoneNumber: e.target.value })
              }
              placeholder="01712345678"
              className={`w-full h-8 px-2 text-sm border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring ${
                errors.phoneNumber ? "border-destructive" : "border-input"
              }`}
            />
            {errors.phoneNumber && (
              <p className="text-sm text-destructive mt-1">
                {errors.phoneNumber}
              </p>
            )}
          </div>

          {/* Address Line 1 */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">
              Address Line 1 <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={formData.addressLine1}
              onChange={(e) =>
                setFormData({ ...formData, addressLine1: e.target.value })
              }
              placeholder="House/Flat no., Street name"
              className={`w-full h-8 px-2 text-sm border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring ${
                errors.addressLine1 ? "border-destructive" : "border-input"
              }`}
            />
            {errors.addressLine1 && (
              <p className="text-sm text-destructive mt-1">
                {errors.addressLine1}
              </p>
            )}
          </div>

          {/* Address Line 2 */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">
              Address Line 2
            </label>
            <input
              type="text"
              value={formData.addressLine2}
              onChange={(e) =>
                setFormData({ ...formData, addressLine2: e.target.value })
              }
              placeholder="Area, Landmark (optional)"
              className="w-full h-8 px-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* City and District */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">
                City <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) =>
                  setFormData({ ...formData, city: e.target.value })
                }
                placeholder="e.g., Dhaka"
                className={`w-full h-8 px-2 text-sm border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring ${
                  errors.city ? "border-destructive" : "border-input"
                }`}
              />
              {errors.city && (
                <p className="text-sm text-destructive mt-1">{errors.city}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-1">
                District <span className="text-destructive">*</span>
              </label>
              <select
                value={formData.district}
                onChange={(e) =>
                  setFormData({ ...formData, district: e.target.value })
                }
                className={`w-full h-8 px-2 text-sm border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring ${
                  errors.district ? "border-destructive" : "border-input"
                }`}
              >
                <option value="">Select District</option>
                {bangladeshDistricts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
              {errors.district && (
                <p className="text-sm text-destructive mt-1">
                  {errors.district}
                </p>
              )}
            </div>
          </div>

          {/* Postal Code */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">
              Postal Code
            </label>
            <input
              type="text"
              value={formData.postalCode}
              onChange={(e) =>
                setFormData({ ...formData, postalCode: e.target.value })
              }
              placeholder="e.g., 1200 (optional)"
              className="w-full h-8 px-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Set as Default */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isDefault"
              checked={formData.isDefault}
              onChange={(e) =>
                setFormData({ ...formData, isDefault: e.target.checked })
              }
              className="w-4 h-4 rounded border-input text-primary focus:ring-2 focus:ring-ring"
            />
            <label
              htmlFor="isDefault"
              className="text-sm font-medium text-foreground"
            >
              Set as default address
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="h-8 px-4 text-sm font-semibold bg-primary text-primary-foreground rounded hover:bg-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              {isPending
                ? "Saving..."
                : isEditing
                  ? "Update Address"
                  : "Add Address"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="h-8 px-4 text-sm font-semibold bg-background border border-border text-foreground rounded hover:bg-muted disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
