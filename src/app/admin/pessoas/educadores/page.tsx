import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { PessoasScreen } from "@/components/painel/admin/pessoas-screen";
import { getSession } from "@/lib/academy/auth";

export const metadata = { title: "Educadores" };

export default async function AdminPessoasPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <AdminShell session={session}>
      <PessoasScreen papel="educador" />
    </AdminShell>
  );
}
