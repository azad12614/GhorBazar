import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { InfoIcon } from "lucide-react";

interface PaymentTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (transactionId: string) => void;
  paymentMethod: "bkash" | "nagad";
  orderTotal: number;
  isLoading?: boolean;
  merchantNumber?: string | null;
}

export function PaymentTransactionModal({
  isOpen,
  onClose,
  onSubmit,
  paymentMethod,
  orderTotal,
  isLoading = false,
  merchantNumber: merchantNumberProp,
}: PaymentTransactionModalProps) {
  const [transactionId, setTransactionId] = useState("");
  const [error, setError] = useState("");

  const merchantNumber = merchantNumberProp || "N/A";
  const paymentMethodName = paymentMethod === "bkash" ? "bKash" : "Nagad";

  const validateTransactionId = (value: string): boolean => {
    // Transaction ID should be exactly 10 digits
    const regex = /^\d{10}$/;
    return regex.test(value);
  };

  const handleSubmit = () => {
    setError("");

    if (!transactionId.trim()) {
      setError("Please enter the transaction ID");
      return;
    }

    if (!validateTransactionId(transactionId)) {
      setError("Invalid transaction ID format. It must be exactly 10 digits.");
      return;
    }

    onSubmit(transactionId);
  };

  const handleClose = () => {
    if (!isLoading) {
      setTransactionId("");
      setError("");
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          handleClose();
        }
      }}
    >
      <DialogContent className="max-w-[95vw] sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Complete {paymentMethodName} Payment</DialogTitle>
          <DialogDescription>
            Follow the steps below to complete your payment
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 px-6 py-5">
          {/* Payment Instructions */}
          <Alert className="border-border/60">
            <InfoIcon className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2 text-xs sm:text-sm">
                <p className="font-semibold text-sm">Payment Instructions:</p>
                <ol className="list-decimal list-inside space-y-1.5 ml-1 sm:ml-2">
                  <li>
                    Open your <strong>{paymentMethodName}</strong> mobile app
                  </li>
                  <li>
                    Select <strong>&ldquo;Send Money&rdquo;</strong>
                  </li>
                  <li className="break-words">
                    Send payment to merchant number:{" "}
                    <strong className="text-primary">{merchantNumber}</strong>
                  </li>
                  <li className="break-words">
                    Amount to pay:{" "}
                    <strong className="text-primary">
                      {orderTotal.toFixed(2)} BDT
                    </strong>
                  </li>
                  <li>Complete the payment in your app</li>
                  <li>
                    You will receive a <strong>Transaction ID</strong> after
                    successful payment
                  </li>
                  <li>Enter that Transaction ID below</li>
                </ol>
              </div>
            </AlertDescription>
          </Alert>

          {/* Transaction ID Input */}
          <div className="space-y-2">
            <Label htmlFor="transactionId" className="text-sm font-medium">
              Transaction ID <span className="text-destructive">*</span>
            </Label>
            <Input
              id="transactionId"
              type="tel"
              placeholder="Enter 10-digit transaction ID"
              value={transactionId}
              onChange={(e) => {
                // Only allow digits, max 10 characters
                const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                setTransactionId(value);
                setError("");
              }}
              disabled={isLoading}
              className="font-mono"
              maxLength={10}
            />
            <p className="text-xs text-muted-foreground">
              Enter the 10-digit transaction ID from {paymentMethodName} after
              completing the payment. This will be verified to prevent duplicate
              transactions.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
            type="button"
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading} type="button">
            {isLoading ? "Processing..." : "Confirm & Place Order"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
