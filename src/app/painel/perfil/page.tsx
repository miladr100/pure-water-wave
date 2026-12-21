import { redirect } from "next/navigation";

import { ProfileScreen } from "@/components/academy/profile-screen";
import { PerfilHjSection } from "@/components/painel/perfil-hj-section";
import { getSession } from "@/lib/academy/auth";
import { academiaVisivel } from "@/lib/academy/enabled";

export const metadata = { title: "Meu perfil" };

// The account's profile inside the panel's frame (the layout draws it).
export default async function PainelPerfilPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/painel/perfil");
  }
  return <ProfileScreen session={session} extra={<PerfilHjSection />} academia={await academiaVisivel()} tutorCard={false} />;
}
