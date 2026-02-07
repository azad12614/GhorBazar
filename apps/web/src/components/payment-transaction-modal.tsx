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
  onSubmit: (transactionId: string, payerPhone?: string) => void;
  paymentMethod: "bkash" | "nagad";
  orderTotal: number;
  isLoading?: boolean;
}

// TODO: Replace with actual merchant numbers from environment variables
const MERCHANT_NUMBERS = {
  bkash: "01630440005",
  nagad: "01630440005",
};

export function PaymentTransactionModal({
  isOpen,
  onClose,
  onSubmit,
  paymentMethod,
  orderTotal,
  isLoading = false,
}: PaymentTransactionModalProps) {
  const [transactionId, setTransactionId] = useState("");
  const [payerPhone, setPayerPhone] = useState("");
  const [error, setError] = useState("");

  const merchantNumber = MERCHANT_NUMBERS[paymentMethod];
  const paymentMethodName = paymentMethod === "bkash" ? "bKash" : "Nagad";

  const validateTransactionId = (value: string): boolean => {
    // Transaction ID should be alphanumeric and between 10-20 characters
    const regex = /^[A-Za-z0-9]{10,20}$/;
    return regex.test(value);
  };

  const validatePhoneNumber = (value: string): boolean => {
    // Bangladesh phone number: should start with 01 and be 11 digits
    const regex = /^01[0-9]{9}$/;
    return regex.test(value.replace(/\s+/g, ""));
  };

  const handleSubmit = () => {
    setError("");

    if (!transactionId.trim()) {
      setError("Please enter the transaction ID");
      return;
    }

    if (!validateTransactionId(transactionId)) {
      setError(
        "Invalid transaction ID format. It should be 10-20 alphanumeric characters.",
      );
      return;
    }

    if (!payerPhone.trim()) {
      setError("Phone number is required for refund verification");
      return;
    }

    if (!validatePhoneNumber(payerPhone)) {
      setError(
        "Invalid phone number. It should be 11 digits starting with 01 (e.g., 01712345678)",
      );
      return;
    }

    onSubmit(transactionId, payerPhone || undefined);
  };

  const handleClose = () => {
    if (!isLoading) {
      setTransactionId("");
      setPayerPhone("");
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
          <DialogTitle className="text-xl sm:text-2xl">
            Complete {paymentMethodName} Payment
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Follow the steps below to complete your payment
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 sm:space-y-4 py-2 sm:py-4">
          {/* Payment Instructions */}
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2 text-xs sm:text-sm">
                <p className="font-semibold">Payment Instructions:</p>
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
            <Label htmlFor="transactionId" className="text-sm sm:text-base">
              Transaction ID <span className="text-destructive">*</span>
            </Label>
            <Input
              id="transactionId"
              placeholder="Enter transaction ID from bKash/Nagad"
              value={transactionId}
              onChange={(e) => {
                setTransactionId(e.target.value.toUpperCase());
                setError("");
              }}
              disabled={isLoading}
              className="font-mono text-sm sm:text-base"
            />
            <p className="text-[10px] sm:text-xs text-muted-foreground">
              The transaction ID is provided by {paymentMethodName} after you
              complete the payment
            </p>
          </div>

          {/* Payer Phone */}
          <div className="space-y-2">
            <Label htmlFor="payerPhone" className="text-sm sm:text-base">
              Your Phone Number <span className="text-destructive">*</span>
            </Label>
            <Input
              id="payerPhone"
              type="tel"
              placeholder="01XXXXXXXXX"
              value={payerPhone}
              onChange={(e) => setPayerPhone(e.target.value)}
              disabled={isLoading}
              className="text-sm sm:text-base"
            />
            <p className="text-[10px] sm:text-xs text-muted-foreground">
              Required for refund verification
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
            type="button"
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            type="button"
            className="w-full sm:w-auto"
          >
            {isLoading ? "Processing..." : "Confirm & Place Order"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
