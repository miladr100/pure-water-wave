import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/academy/auth";
import { connectDB } from "@/lib/mongodb";
import { loadContext, modulosDe } from "@/lib/hj/data";

// The member's testimony module exists only while it is theirs: their
// team works in an active testimony project, or the administrator forces
// it on. Educators always get in.
export default async function PainelTestemunhoLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (session && session.role !== "tutor" && process.env.MONGODB_URI) {
    await connectDB();
    const context = await loadContext(session);
    if (context && !(await modulosDe(context)).testemunho) {
      redirect("/painel");
    }
  }
  return children;
}
