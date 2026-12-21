import type { ReactNode } from "react";

import { getSession } from "@/lib/academy/auth";
import { requireAcademia } from "@/lib/academy/enabled";

// A page of the academy: there only while the module is switched on.
export default async function AcademyAdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (session) {
    await requireAcademia(session);
  }
  return children;
}
