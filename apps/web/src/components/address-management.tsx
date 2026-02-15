import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/utils/orpc";
import { toast } from "sonner";
import { AddressFormModal } from "@/components/address-form-modal";
import { getErrorMessage } from "@/utils/error";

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

export function AddressManagement() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  // Fetch addresses
  const { data: profile, isLoading } = useQuery({
    queryKey: ["buyer", "profile"],
    queryFn: async () => {
      const result = await client.buyer.getProfile();
      return result;
    },
  });

  const addresses = (profile?.addresses ?? []) as unknown as Address[];

  // Delete address mutation
  const deleteAddressMutation = useMutation({
    mutationFn: async (addressId: string) => {
      await client.buyer.addresses.delete({ addressId });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["buyer", "profile"] });
      toast.success("Address deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "deleting your address"));
    },
  });

  // Set default address mutation
  const setDefaultMutation = useMutation({
    mutationFn: async (addressId: string) => {
      await client.buyer.addresses.setDefault({ addressId });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["buyer", "profile"] });
      toast.success("Default address updated");
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "setting default address"));
    },
  });

  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingAddress(null);
    setIsModalOpen(true);
  };

  const handleDelete = (addressId: string) => {
    if (confirm("Are you sure you want to delete this address?")) {
      deleteAddressMutation.mutate(addressId);
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-3">
        <div className="h-24 bg-muted rounded"></div>
        <div className="h-24 bg-muted rounded"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Add New Address Button */}
      <button
        onClick={handleAddNew}
        className="h-8 px-4 text-sm font-semibold bg-primary text-primary-foreground rounded hover:bg-primary/80 transition-opacity"
      >
        Add New Address
      </button>

      {/* Address List */}
      {addresses.length === 0 ? (
        <div className="text-center py-8 bg-muted/50 rounded border border-dashed border-border">
          <p className="text-muted-foreground text-sm">
            No delivery addresses saved yet
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Add your first address to get started
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((address) => (
            <div
              key={address.id}
              className="border border-border rounded-lg p-4 bg-card relative"
            >
              {/* Default Badge */}
              {address.isDefault && (
                <span className="absolute top-2 right-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary">
                  Default
                </span>
              )}

              {/* Address Label */}
              <h3 className="font-semibold text-foreground mb-2">
                {address.label}
              </h3>

              {/* Address Details */}
              <div className="space-y-1 text-sm text-muted-foreground">
                <p className="text-foreground font-medium">
                  {address.fullName}
                </p>
                <p>{address.phoneNumber}</p>
                <p>
                  {address.addressLine1}
                  {address.addressLine2 && `, ${address.addressLine2}`}
                </p>
                <p>
                  {address.city}, {address.district}
                  {address.postalCode && ` ${address.postalCode}`}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-3">
                {!address.isDefault && (
                  <button
                    onClick={() => setDefaultMutation.mutate(address.id)}
                    disabled={setDefaultMutation.isPending}
                    className="text-xs px-2 py-1 border border-border rounded hover:bg-muted disabled:opacity-50"
                  >
                    Set as Default
                  </button>
                )}
                <button
                  onClick={() => handleEdit(address)}
                  className="text-xs px-2 py-1 border border-border rounded hover:bg-muted"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(address.id)}
                  disabled={deleteAddressMutation.isPending}
                  className="text-xs px-2 py-1 text-destructive border border-destructive/20 rounded hover:bg-destructive/10 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Address Form Modal */}
      {isModalOpen && (
        <AddressFormModal
          address={editingAddress}
          onClose={() => {
            setIsModalOpen(false);
            setEditingAddress(null);
          }}
        />
      )}
    </div>
  );
}
