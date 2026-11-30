import type { ReactNode } from "react";
import { requireUser } from "@/lib/auth";

/**
 * Protected route wrapper: every page under (protected) requires a verified
 * Supabase session. The proxy does an optimistic redirect first; this is the
 * authoritative server-side check.
 */
export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  await requireUser();
  return <>{children}</>;
}
