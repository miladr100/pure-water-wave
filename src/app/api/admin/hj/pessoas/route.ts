import { NextResponse } from "next/server";

import { serverError } from "@/lib/academy/http";
import { activeProjects, pessoaRow, projetosEmFoco, sameId, USER_FIELDS, type EquipeDoc, type UserDoc } from "@/lib/hj/data";
import type { PessoaRow } from "@/lib/hj/types";
import { AcademyUser } from "@/models/academy-user";
import { HjEquipe } from "@/models/hj-equipe";
import { pessoasVisiveis } from "@/lib/hj/alcance";

import { educatorContext } from "../_lib/shared";

// Everyone with an academy account and their roles in the panel: members,
// educators (role tutor) and administrators (tutor + isAdmin), with the
// (an educator gets only the people `pessoasVisiveis` allows)
// team each one is in for the projects running now. `?papel=` keeps one group.
export async function GET(request: Request) {
  try {
    const result = await educatorContext();
    if (!result.ok) {
      return result.response;
    }
    const { context } = result;
    const params = new URL(request.url).searchParams;
    const papel = params.get("papel");
    const busca = params.get("busca")?.trim().toLowerCase() ?? "";
    const programa = params.get("programa") ?? "";
    const turma = params.get("turma") ?? "";

    // an educator lists the members they follow, unless marked to see everyone
    const visiveis = await pessoasVisiveis(context);
    const users = ((await AcademyUser.find().select(USER_FIELDS).sort({ fullName: 1 }).lean()) as UserDoc[]).filter(
      (user) => !visiveis || visiveis.has(user._id.toString()),
    );
    // each person's team in the projects running now (RM or testimony; a
    // team works in its own project since 07/12/2026), active projects first
    const ativos = new Set((await activeProjects()).map((item) => item._id.toString()));
    const equipes = ((await HjEquipe.find({ projetoId: { $in: await projetosEmFoco(context) } }).lean()) as EquipeDoc[]).sort(
      (a, b) => Number(ativos.has(String(b.projetoId))) - Number(ativos.has(String(a.projetoId))),
    );

    const rows: PessoaRow[] = users.map((user) => {
      const equipe = equipes.find((item) => item.membroIds.some((id) => sameId(id, user._id))) ?? null;
      return pessoaRow(user, equipe, context.hoje);
    });

    const filtered = rows.filter((row) => {
      if (busca && !row.nome.toLowerCase().includes(busca) && !row.email.toLowerCase().includes(busca)) {
        return false;
      }
      if (programa && row.programa !== programa) {
        return false;
      }
      if (turma && row.turma !== turma) {
        return false;
      }
      switch (papel) {
        case "educador":
          return row.papeis.educador;
        case "administrador":
          return row.papeis.administrador;
        case "membro":
          return !row.papeis.educador;
        case "capitao":
          return row.papeis.capitao;
        default:
          return true;
      }
    });

    return NextResponse.json({ pessoas: filtered, papel: papel ?? "todos" });
  } catch (error) {
    return serverError("Erro ao listar pessoas", error, "Não foi possível carregar as pessoas");
  }
}
