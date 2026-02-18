import { useNavigate } from "@tanstack/react-router";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SortOptionsProps {
  sortBy: "price" | "createdAt" | "popularity";
  sortOrder: "asc" | "desc";
}

const sortOptions = [
  { label: "Relevance", sortBy: "popularity", sortOrder: "desc" },
  { label: "Price: Low to High", sortBy: "price", sortOrder: "asc" },
  { label: "Price: High to Low", sortBy: "price", sortOrder: "desc" },
  { label: "Newest First", sortBy: "createdAt", sortOrder: "desc" },
  { label: "Oldest First", sortBy: "createdAt", sortOrder: "asc" },
  { label: "Most Popular", sortBy: "popularity", sortOrder: "desc" },
] as const;

export function SortOptions({ sortBy, sortOrder }: SortOptionsProps) {
  const navigate = useNavigate();
  const currentOption = sortOptions.find(
    (opt) => opt.sortBy === sortBy && opt.sortOrder === sortOrder,
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="sm" className="min-w-[180px]" />
        }
      >
        <span className="flex-1 text-left">
          {currentOption?.label || "Sort by"}
        </span>
        <ChevronDown className="h-4 w-4 ml-2 opacity-50" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[200px]">
        {sortOptions.map((option) => (
          <DropdownMenuItem
            key={option.label}
            className="flex items-center justify-between w-full cursor-pointer"
            onClick={() =>
              void navigate({
                to: "/products/all",
                search: (prev) => ({
                  ...prev,
                  limit: prev.limit ?? 20,
                  sortBy: option.sortBy,
                  sortOrder: option.sortOrder,
                  page: 1,
                }),
              })
            }
          >
            <span>{option.label}</span>
            {option.sortBy === sortBy && option.sortOrder === sortOrder && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
