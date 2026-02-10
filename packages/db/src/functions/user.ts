import { db } from "../index";
import { user } from "../schema/auth";
import { eq } from "drizzle-orm";

export async function getUserByEmail(email: string) {
  const [existingUser] = await db
    .select()
    .from(user)
    .where(eq(user.email, email))
    .limit(1);

  return existingUser || null;
}

export async function checkEmailExists(email: string): Promise<boolean> {
  const existingUser = await getUserByEmail(email);
  return !!existingUser;
}
