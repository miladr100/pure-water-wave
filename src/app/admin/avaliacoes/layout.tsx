import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { getSession } from "@/lib/academy/auth";

// Avaliações de educadores e administradores: escrever (administradores),
// atribuir aos membros e acompanhar os resultados.
export default async function AdminAvaliacoesLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return <AdminShell session={session}>{children}</AdminShell>;
}
