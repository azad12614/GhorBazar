import { Badge } from "../ui/badge";

interface StockBadgeProps {
  stockQuantity: number;
  className?: string;
}

export function StockBadge({ stockQuantity, className }: StockBadgeProps) {
  if (stockQuantity === 0) {
    return (
      <Badge variant="destructive" className={className}>
        Out of Stock
      </Badge>
    );
  }

  if (stockQuantity <= 10) {
    return (
      <Badge
        variant="outline"
        className={`border-orange-500 text-orange-500 ${className}`}
      >
        Low Stock - {stockQuantity} left
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className={`border-green-500 text-green-500 ${className}`}
    >
      In Stock
    </Badge>
  );
}
