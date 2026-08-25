import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import type { UserRole } from "@prisma/client";

/**
 * Server-side authorization guard. Every dashboard layout and API route
 * that requires a role calls this instead of trusting client-side state —
 * client checks are UX only, this is the real gate.
 */
export async function requireRole(...roles: UserRole[]) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (!roles.includes(session.user.role)) redirect("/");
  return session;
}

export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  return session;
}

export async function getSession() {
  return getServerSession(authOptions);
}
