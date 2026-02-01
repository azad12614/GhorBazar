import { redirect } from "@tanstack/react-router";
import { authClient } from "./auth-client";

export async function requireVendor() {
  const { data: session } = await authClient.getSession();

  if (!session?.user) {
    throw redirect({ to: "/login" });
  }

  const userRole = session.user.role;
  if (userRole !== "vendor") {
    throw redirect({ to: "/dashboard" });
  }

  return session;
}

export async function requireBuyer() {
  const { data: session } = await authClient.getSession();

  if (!session?.user) {
    throw redirect({ to: "/login" });
  }

  const userRole = session.user.role;
  if (userRole !== "buyer") {
    throw redirect({ to: "/vendor/dashboard" });
  }

  return session;
}

export async function requireAuth() {
  const { data: session } = await authClient.getSession();

  if (!session?.user) {
    throw redirect({ to: "/login" });
  }

  return session;
}

export async function redirectIfAuthenticated() {
  const { data: session } = await authClient.getSession();

  if (session?.user) {
    const userRole = session.user.role;
    if (userRole === "vendor") {
      throw redirect({ to: "/vendor/dashboard" });
    } else if (userRole === "admin") {
      throw redirect({ to: "/" }); // Admin dashboard route needs to be created
    } else {
      throw redirect({ to: "/dashboard" });
    }
  }

  return null;
}
