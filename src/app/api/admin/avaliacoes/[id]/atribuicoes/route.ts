import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { isObjectId, jsonError, serverError } from "@/lib/academy/http";
import { alcanceDe, type Alcance, type AvaliacaoDoc } from "@/lib/avaliacoes/server";
import type { AvaliacaoAtribuicoes } from "@/lib/avaliacoes/types";
import { HjAvaliacaoAtribuicao } from "@/models/hj-avaliacao-atribuicao";

import { educatorContext } from "../../../../painel/_lib/context";
import { avaliacaoPara } from "../../_shared";

type Params = { params: Promise<{ id: string }> };

async function shape(avaliacao: AvaliacaoDoc, alcance: Alcance): Promise<AvaliacaoAtribuicoes> {
  const ativas = await HjAvaliacaoAtribuicao.find({ avaliacaoId: avaliacao._id, estado: "ativa" }).select("userId").lean();
  const atribuidos = new Set(ativas.map((linha) => linha.userId.toString()));

  return {
    todos: alcance.todos,
    membros: alcance.membros.map((membro) => ({
      id: membro._id.toString(),
      fullName: membro.fullName ?? "",
      programa: membro.hj?.perfil?.programa ?? null,
      turma: membro.hj?.perfil?.turma ?? "",
      equipe: alcance.equipeDe.get(membro._id.toString()) ?? "",
      atribuida: atribuidos.has(membro._id.toString()),
    })),
  };
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const result = await educatorContext();
    if (!result.ok) {
      return result.response;
    }
    const found = await avaliacaoPara(result.context, (await params).id);
    if (!found.ok) {
      return found.response;
    }
    return NextResponse.json(await shape(found.avaliacao, await alcanceDe(result.context)));
  } catch (error) {
    return serverError("Erro ao carregar atribuições", error, "Não foi possível carregar os membros");
  }
}

// The body is the list of members, among those the person follows, who
// must sit the evaluation. An educator's list never touches the members of
// another educator's teams. Whoever is left out keeps their attempts: the
// assignment is cancelled, and assigning again brings the results back.
export async function PUT(request: Request, { params }: Params) {
  try {
    const result = await educatorContext();
    if (!result.ok) {
      return result.response;
    }
    const { context } = result;
    const found = await avaliacaoPara(context, (await params).id);
    if (!found.ok) {
      return found.response;
    }
    const { avaliacao } = found;
    if (!avaliacao.publicada) {
      return jsonError("Publique a avaliação antes de atribuí-la", 409, { code: "NOT_PUBLISHED" });
    }

    const body = (await request.json().catch(() => ({}))) as { userIds?: unknown };
    if (!Array.isArray(body.userIds) || !body.userIds.every((id) => typeof id === "string" && isObjectId(id))) {
      return jsonError("Lista de membros inválida", 400, { code: "INVALID_LIST" });
    }

    const alcance = await alcanceDe(context);
    const meus = [...alcance.ids].map((id) => new Types.ObjectId(id));
    const queridos = [...new Set(body.userIds as string[])].filter((id) => alcance.ids.has(id)).map((id) => new Types.ObjectId(id));

    await HjAvaliacaoAtribuicao.updateMany(
      { avaliacaoId: avaliacao._id, estado: "ativa", userId: { $in: meus, $nin: queridos } },
      { $set: { estado: "cancelada" } },
    );
    if (queridos.length > 0) {
      await HjAvaliacaoAtribuicao.bulkWrite(
        queridos.map((userId) => ({
          updateOne: {
            filter: { avaliacaoId: avaliacao._id, userId },
            update: { $set: { estado: "ativa" }, $setOnInsert: { atribuidoPor: context.user._id } },
            upsert: true,
          },
        })),
      );
    }

    return NextResponse.json(await shape(avaliacao, alcance));
  } catch (error) {
    return serverError("Erro ao salvar atribuições", error, "Não foi possível salvar os membros");
  }
}
