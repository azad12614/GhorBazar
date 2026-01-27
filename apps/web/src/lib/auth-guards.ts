import { redirect } from "@tanstack/react-router";
import { authClient } from "./auth-client";

export async function requireVendor() {
  const { data: session } = await authClient.getSession();

  if (!session?.user) {
    redirect({ to: "/login" });
    return null;
  }

  const userRole = session.user.role;
  if (userRole !== "vendor") {
    redirect({ to: "/dashboard" });
    return null;
  }

  return session;
}

export async function requireBuyer() {
  const { data: session } = await authClient.getSession();

  if (!session?.user) {
    redirect({ to: "/login" });
    return null;
  }

  const userRole = session.user.role;
  if (userRole !== "buyer") {
    redirect({ to: "/vendor/dashboard" });
    return null;
  }

  return session;
}

export async function requireAuth() {
  const { data: session } = await authClient.getSession();

  if (!session?.user) {
    redirect({ to: "/login" });
    return null;
  }

  return session;
}
