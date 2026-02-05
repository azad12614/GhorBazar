/* eslint-disable @typescript-eslint/no-misused-promises */
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Settings, LayoutDashboard, LogOut, Store } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { Button } from "./ui/button";
import { toast } from "sonner";

interface UserMenuProps {
  session: {
    user: {
      name: string;
      email: string;
      role?: string | null;
      image?: string | null;
    };
  };
}

export default function UserMenu({ session }: UserMenuProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isVendor = session.user.role === "vendor";
  const dashboardLink = isVendor ? "/vendor/dashboard" : "/dashboard";

  // Get user initials for fallback
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full bg-white/10 hover:bg-white/20 text-white h-10 w-10 p-0 overflow-hidden"
        >
          {session.user.image ? (
            <img
              src={session.user.image}
              alt={session.user.name}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-[#1eb3e0] text-white font-semibold flex items-center justify-center">
              {getInitials(session.user.name)}
            </div>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-64 bg-card border-border shadow-lg rounded-lg p-2"
        align="end"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <div className="flex flex-col space-y-0.5 px-2 py-2">
              <p className="text-sm font-semibold leading-none text-foreground">
                {session.user.name}
              </p>
              <p className="text-xs leading-none text-muted-foreground mt-1">
                {session.user.email}
              </p>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="my-1" />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link
              to={dashboardLink}
              className="cursor-pointer flex items-center rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
            >
              {isVendor ? (
                <Store className="mr-3 h-4 w-4 text-muted-foreground" />
              ) : (
                <LayoutDashboard className="mr-3 h-4 w-4 text-muted-foreground" />
              )}
              <span>{isVendor ? "Vendor Dashboard" : "Dashboard"}</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link
              to="/settings"
              className="cursor-pointer flex items-center rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
            >
              <Settings className="mr-3 h-4 w-4 text-muted-foreground" />
              <span>Settings</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="my-1" />
        {}
        <DropdownMenuItem
          className="cursor-pointer text-destructive focus:text-destructive rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-destructive/10"
          onClick={async () => {
            // Optimistically clear the UI
            queryClient.setQueryData(["$session"], null);

            await authClient.signOut({
              fetchOptions: {
                onSuccess: () => {
                  toast.success("Signed out successfully");
                  void navigate({ to: "/" });
                },
                onError: () => {
                  // Refetch on error to restore correct state
                  void queryClient.invalidateQueries({
                    queryKey: ["$session"],
                  });
                },
              },
            });
          }}
        >
          <LogOut className="mr-3 h-4 w-4" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
