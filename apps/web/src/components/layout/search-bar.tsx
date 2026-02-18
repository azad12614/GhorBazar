import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";

export function SearchBar() {
  const navigate = useNavigate();
  const routerState = useRouterState();

  // Get search param from URL
  const getSearchParam = () => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      return params.get("search") || "";
    }
    return "";
  };

  const [query, setQuery] = useState(getSearchParam());

  // Sync with URL changes whenever the router state changes
  useEffect(() => {
    const urlSearch = getSearchParam();
    setQuery(urlSearch);
  }, [routerState.location.href]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      void navigate({
        to: "/products/all",
        search: {
          page: 1,
          limit: 20,
          sortBy: "createdAt",
          sortOrder: "desc",
          search: query.trim(),
        },
      });
    }
  };

  return (
    <form
      onSubmit={handleSearch}
      className="relative w-full max-w-125 mx-auto md:mx-0"
    >
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
      <Input
        type="search"
        placeholder="Search for products..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full pl-10 pr-4 h-10 bg-background"
      />
      <kbd className="hidden md:inline-flex absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
        <span className="text-xs">⌘</span>K
      </kbd>
    </form>
  );
}
