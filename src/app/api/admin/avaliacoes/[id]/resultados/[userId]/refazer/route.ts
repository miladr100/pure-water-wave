import { NextResponse } from "next/server";

import { jsonError, serverError } from "@/lib/academy/http";
import { alcanceDe } from "@/lib/avaliacoes/server";
import { HjAvaliacaoAtribuicao } from "@/models/hj-avaliacao-atribuicao";
import { HjAvaliacaoTentativa } from "@/models/hj-avaliacao-tentativa";

import { educatorContext } from "../../../../../../painel/_lib/context";
import { avaliacaoPara } from "../../../../_shared";

type Params = { params: Promise<{ id: string; userId: string }> };

// An evaluation that is sat once can be opened again for one member: the
// educator read the answers and wants them to try again. The permission is
// spent by the next sitting; `liberada: false` takes it back before that.
export async function PUT(request: Request, { params }: Params) {
  try {
    const result = await educatorContext();
    if (!result.ok) {
      return result.response;
    }
    const { context } = result;
    const { id, userId } = await params;
    const found = await avaliacaoPara(context, id);
    if (!found.ok) {
      return found.response;
    }

    const body = (await request.json().catch(() => null)) as { liberada?: unknown } | null;
    if (typeof body?.liberada !== "boolean") {
      return jsonError("Pedido inválido", 400);
    }

    const alcance = await alcanceDe(context);
    const atribuicao = alcance.ids.has(userId)
      ? await HjAvaliacaoAtribuicao.findOne({ avaliacaoId: found.avaliacao._id, userId, estado: "ativa" })
      : null;
    if (!atribuicao) {
      return jsonError("Membro não encontrado", 404, { code: "NOT_FOUND" });
    }
    if (body.liberada && !(await HjAvaliacaoTentativa.exists({ avaliacaoId: found.avaliacao._id, userId }))) {
      return jsonError("O membro ainda não fez a avaliação", 409, { code: "NOT_TAKEN" });
    }

    atribuicao.novaTentativa = body.liberada;
    atribuicao.novaTentativaPor = body.liberada ? context.user._id : null;
    await atribuicao.save();

    return NextResponse.json({ refazerLiberado: body.liberada });
  } catch (error) {
    return serverError("Erro ao liberar nova tentativa", error, "Não foi possível liberar a nova tentativa");
  }
}
