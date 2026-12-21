import { NextResponse } from "next/server";

import { jsonError, serverError } from "@/lib/academy/http";
import { attemptResult } from "@/lib/academy/serialize";
import { alcanceDe, andamentoDe, melhorTentativa } from "@/lib/avaliacoes/server";
import type { RespostasDoMembro } from "@/lib/avaliacoes/types";

import { educatorContext } from "../../../../../painel/_lib/context";
import { avaliacaoPara } from "../../../_shared";

type Params = { params: Promise<{ id: string; userId: string }> };

// What one member answered, sitting by sitting: an educator who asked for
// a second sitting reads it even when the first one still counts.
export async function GET(_request: Request, { params }: Params) {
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

    const alcance = await alcanceDe(context);
    const membro = alcance.membros.find((item) => item._id.toString() === userId);
    const linha = (await andamentoDe([found.avaliacao._id], alcance)).get(found.avaliacao._id.toString())!;
    const tentativas = linha.tentativas.get(userId) ?? [];
    const melhor = melhorTentativa(tentativas);
    if (!membro || !melhor) {
      return jsonError("Respostas não encontradas", 404, { code: "NOT_FOUND" });
    }

    const body: RespostasDoMembro = {
      fullName: membro.fullName ?? "",
      tentativas: tentativas.map((tentativa) => ({
        conta: tentativa === melhor,
        resultado: attemptResult(tentativa, context.session.language, found.avaliacao.passThreshold),
      })),
    };
    return NextResponse.json(body);
  } catch (error) {
    return serverError("Erro ao carregar respostas", error, "Não foi possível carregar as respostas");
  }
}
