import type { Types } from "mongoose";

import { AcademyUser } from "@/models/academy-user";
import { HjEquipe } from "@/models/hj-equipe";

import { activeProjects, type PanelContext } from "./data";

// Whose record an educator may open in Pessoas. An administrator, and an
// educator the administrators marked as seeing everyone, get `null` (no
// limit). Any other educator gets the members they follow — the teams of
// the running projects that are theirs and the members assigned to them
// one to one — and themself.
export async function pessoasVisiveis(context: PanelContext): Promise<Set<string> | null> {
  if (context.papeis.administrador) {
    return null;
  }
  const eu = (await AcademyUser.findById(context.user._id).select("verTodosMembros").lean()) as { verTodosMembros?: boolean } | null;
  if (eu?.verTodosMembros) {
    return null;
  }
  const ativos = await activeProjects();
  const equipes = (await HjEquipe.find({ projetoId: { $in: ativos.map((projeto) => projeto._id) }, educadorId: context.user._id })
    .select("membroIds")
    .lean()) as { membroIds: Types.ObjectId[] }[];
  const diretos = (await AcademyUser.find({ assignedTutorId: context.user._id }).select("_id").lean()) as { _id: Types.ObjectId }[];
  return new Set([
    context.user._id.toString(),
    ...equipes.flatMap((equipe) => equipe.membroIds.map((id) => id.toString())),
    ...diretos.map((user) => user._id.toString()),
  ]);
}
