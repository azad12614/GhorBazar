import { Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 9999,
  disabled = false,
}: QuantitySelectorProps) {
  const [inputValue, setInputValue] = useState(value.toString());

  // Sync local state when external value changes (e.g., from cart updates)
  useEffect(() => {
    setInputValue(value.toString());
  }, [value]);

  const clampAndUpdate = (val: string) => {
    const numValue = parseInt(val) || min;
    const clampedValue = Math.max(min, Math.min(max, numValue));
    setInputValue(clampedValue.toString());
    if (clampedValue !== value) {
      onChange(clampedValue);
    }
  };

  const handleIncrement = () => {
    if (value < max) {
      const newValue = value + 1;
      setInputValue(newValue.toString());
      onChange(newValue);
    }
  };

  const handleDecrement = () => {
    if (value > min) {
      const newValue = value - 1;
      setInputValue(newValue.toString());
      onChange(newValue);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow typing any value (including empty string)
    setInputValue(e.target.value);
  };

  const handleBlur = () => {
    // Clamp value when user stops typing
    clampAndUpdate(inputValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      // Clamp value when user presses Enter
      clampAndUpdate(inputValue);
      e.currentTarget.blur(); // Remove focus
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={handleDecrement}
        disabled={disabled || value <= min}
        className="h-9 w-9 sm:h-10 sm:w-10"
      >
        <Minus className="h-3 w-3 sm:h-4 sm:w-4" />
      </Button>

      <Input
        type="number"
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        min={min}
        max={max}
        className="w-16 sm:w-20 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />

      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={handleIncrement}
        disabled={disabled || value >= max}
        className="h-9 w-9 sm:h-10 sm:w-10"
      >
        <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
      </Button>
    </div>
  );
}
