import { useState, useEffect } from "react";
import { X, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface FilterState {
  categoryId?: string;
  subcategoryId?: string;
  brand?: string;
  priceMin?: number;
  priceMax?: number;
  rating?: number;
  freeShipping?: boolean;
  inStock?: boolean;
  onSale?: boolean;
}

interface Subcategory {
  id: string;
  name: string;
  slug: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  subcategories?: Subcategory[];
  [key: string]: unknown;
}

interface ProductFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  onClearAll?: () => void;
  onClose?: () => void;
  isOpen?: boolean;
  categories?: Category[];
}

const priceRanges = [
  { label: "Under ৳500", min: 0, max: 500 },
  { label: "৳500 - ৳2,000", min: 500, max: 2000 },
  { label: "৳2,000 - ৳5,000", min: 2000, max: 5000 },
  { label: "৳5,000 - ৳10,000", min: 5000, max: 10000 },
  { label: "Over ৳10,000", min: 10000, max: 999999 },
];

const ratingOptions = [
  { label: "4★ & above", value: 4 },
  { label: "3★ & above", value: 3 },
  { label: "2★ & above", value: 2 },
  { label: "1★ & above", value: 1 },
];

export function ProductFilters({
  filters,
  onFilterChange,
  onClearAll,
  onClose,
  isOpen = true,
  categories = [],
}: ProductFiltersProps) {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);
  const [sliderMin, setSliderMin] = useState(localFilters.priceMin || 0);
  const [sliderMax, setSliderMax] = useState(localFilters.priceMax || 50000);

  // Sync with external filter changes (e.g., when URL query params change)
  useEffect(() => {
    setLocalFilters(filters);
    setSliderMin(filters.priceMin ?? 0);
    setSliderMax(filters.priceMax ?? 50000);
  }, [filters]);

  const updateFilter = (
    key: keyof FilterState,
    value: FilterState[keyof FilterState],
  ) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearAllFilters = () => {
    if (onClearAll) {
      // Use atomic clear if provided (single navigation)
      onClearAll();
      // Reset local UI state
      setLocalFilters({});
      setSliderMin(0);
      setSliderMax(50000);
    } else {
      // Fallback to legacy behavior
      const emptyFilters: FilterState = {};
      setLocalFilters(emptyFilters);
      setSliderMin(0);
      setSliderMax(50000);
      onFilterChange(emptyFilters);
    }
  };

  const hasActiveFilters = Object.keys(localFilters).length > 0;

  return (
    <div
      className={`bg-card border border-border rounded-lg p-4 md:p-6 ${isOpen ? "block" : "hidden md:block"}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5" />
          Filters
        </h3>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="text-xs"
            >
              Clear All
            </Button>
          )}
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="md:hidden"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-6">
        <h4 className="font-medium mb-4">Category</h4>
        <select
          value={localFilters.categoryId || ""}
          onChange={(e) => {
            const newFilters = {
              ...localFilters,
              categoryId: e.target.value || undefined,
              subcategoryId: undefined, // reset subcategory when category changes
            };
            setLocalFilters(newFilters);
            onFilterChange(newFilters);
          }}
          className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        {/* Subcategory Filter — shown when a category with subcategories is selected */}
        {(() => {
          const selectedCat = categories.find(
            (c) => c.id === localFilters.categoryId,
          );
          const subs = selectedCat?.subcategories ?? [];
          if (!selectedCat || subs.length === 0) return null;
          return (
            <select
              value={localFilters.subcategoryId || ""}
              onChange={(e) =>
                updateFilter("subcategoryId", e.target.value || undefined)
              }
              className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm mt-2"
            >
              <option value="">All Subcategories</option>
              {subs.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          );
        })()}
      </div>

      {/* Brand Filter */}
      <div className="mb-6">
        <h4 className="font-medium mb-4">Brand</h4>
        <select
          value={localFilters.brand || ""}
          onChange={(e) => updateFilter("brand", e.target.value || undefined)}
          className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
        >
          <option value="">All Brands</option>
          <option value="Shah Cement">Shah Cement</option>
          <option value="BSRM">BSRM</option>
          <option value="Berger">Berger</option>
          <option value="Asian Paints">Asian Paints</option>
          <option value="RAK Ceramics">RAK Ceramics</option>
          <option value="Partex">Partex</option>
          <option value="RFL">RFL</option>
        </select>
      </div>

      {/* Price Range */}
      <div className="mb-6">
        <h4 className="font-medium mb-4">Price Range</h4>
        <div className="space-y-4">
          {/* Price Display */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              ৳{sliderMin.toLocaleString()}
            </span>
            <span className="text-muted-foreground">
              ৳{sliderMax.toLocaleString()}
            </span>
          </div>

          {/* Dual Range Slider */}
          <div className="relative pt-1 pb-3">
            <div className="relative h-1.5 bg-muted rounded-full">
              <div
                className="absolute h-1.5 bg-primary rounded-full"
                style={{
                  left: `${(sliderMin / 50000) * 100}%`,
                  right: `${100 - (Math.min(sliderMax, 50000) / 50000) * 100}%`,
                }}
              />
            </div>
            <input
              type="range"
              min="0"
              max="50000"
              step="100"
              value={Math.min(sliderMin, 50000)}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val <= sliderMax - 500) {
                  setSliderMin(val);
                  updateFilter("priceMin", val || undefined);
                }
              }}
              className="absolute w-full -top-[3px] appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:shadow-md [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-background [&::-moz-range-thumb]:shadow-md"
            />
            <input
              type="range"
              min="0"
              max="50000"
              step="100"
              value={Math.min(sliderMax, 50000)}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val >= sliderMin + 500) {
                  setSliderMax(val);
                  updateFilter("priceMax", val || undefined);
                }
              }}
              className="absolute w-full -top-[3px] appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:shadow-md [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-background [&::-moz-range-thumb]:shadow-md"
            />
          </div>

          {/* Range Inputs */}
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <Label
                htmlFor="priceMin"
                className="text-xs text-muted-foreground mb-1"
              >
                Min
              </Label>
              <Input
                id="priceMin"
                type="number"
                placeholder="৳0"
                value={sliderMin}
                onChange={(e) => {
                  const value = e.target.value ? Number(e.target.value) : 0;
                  if (value <= sliderMax - 500) {
                    setSliderMin(value);
                    updateFilter("priceMin", value || undefined);
                  }
                }}
                className="h-9 text-sm"
              />
            </div>
            <div className="flex-1">
              <Label
                htmlFor="priceMax"
                className="text-xs text-muted-foreground mb-1"
              >
                Max
              </Label>
              <Input
                id="priceMax"
                type="number"
                placeholder="৳50000"
                value={sliderMax}
                onChange={(e) => {
                  const value = e.target.value ? Number(e.target.value) : 50000;
                  if (value >= sliderMin + 500) {
                    setSliderMax(value);
                    updateFilter("priceMax", value || undefined);
                  }
                }}
                className="h-9 text-sm"
              />
            </div>
          </div>

          {/* Quick Price Buttons */}
          <div className="flex flex-wrap gap-2">
            {priceRanges.map((range) => (
              <button
                key={range.label}
                onClick={() => {
                  setSliderMin(range.min);
                  setSliderMax(range.max);
                  const newFilters = {
                    ...localFilters,
                    priceMin: range.min || undefined,
                    priceMax: range.max || undefined,
                  };
                  setLocalFilters(newFilters);
                  onFilterChange(newFilters);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  localFilters.priceMin === range.min &&
                  localFilters.priceMax === range.max
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-muted hover:bg-muted/80"
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Rating */}
      <div className="mb-6">
        <h4 className="font-medium mb-4">Minimum Rating</h4>
        <div className="flex flex-wrap gap-2">
          {ratingOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => {
                if (localFilters.rating === option.value) {
                  updateFilter("rating", undefined);
                } else {
                  updateFilter("rating", option.value);
                }
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                localFilters.rating === option.value
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-muted hover:bg-muted/80"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Filters */}
      <div>
        <h4 className="font-medium mb-4">Quick Filters</h4>
        <div className="space-y-3">
          <label className="flex items-center space-x-2 cursor-pointer group">
            <Checkbox
              id="freeShipping"
              checked={localFilters.freeShipping || false}
              onCheckedChange={(checked) =>
                updateFilter("freeShipping", checked)
              }
              className="border-2"
            />
            <span className="text-sm font-normal group-hover:text-primary transition-colors">
              Free Shipping
            </span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer group">
            <Checkbox
              id="inStock"
              checked={localFilters.inStock || false}
              onCheckedChange={(checked) => updateFilter("inStock", checked)}
              className="border-2"
            />
            <span className="text-sm font-normal group-hover:text-primary transition-colors">
              In Stock
            </span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer group">
            <Checkbox
              id="onSale"
              checked={localFilters.onSale || false}
              onCheckedChange={(checked) => updateFilter("onSale", checked)}
              className="border-2"
            />
            <span className="text-sm font-normal group-hover:text-primary transition-colors">
              On Sale
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
