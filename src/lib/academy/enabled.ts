import { redirect } from "next/navigation";

import type { SessionPayload } from "@/lib/academy/auth";
import { connectDB } from "@/lib/mongodb";
import { hjConfiguracao } from "@/models/hj-configuracao";

// The academy (courses with videos) is a module an administrator switches
// on in Configurações. Switched off it leaves the menus and its pages send
// the person home; nothing is erased, so switching it back on brings the
// courses and everyone's progress as they were.
export async function academiaVisivel() {
  if (!process.env.MONGODB_URI) {
    return false;
  }
  await connectDB();
  return (await hjConfiguracao()).modulos.academia === "visivel";
}

export async function requireAcademia(session: SessionPayload) {
  if (!(await academiaVisivel())) {
    redirect(session.role === "tutor" ? "/admin" : "/painel");
  }
}
