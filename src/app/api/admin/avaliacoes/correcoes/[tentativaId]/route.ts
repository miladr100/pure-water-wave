import { NextResponse } from "next/server";

import { isObjectId, jsonError, serverError } from "@/lib/academy/http";
import { alcanceDe, tentativasQueContam } from "@/lib/avaliacoes/server";
import { HjAvaliacaoTentativa } from "@/models/hj-avaliacao-tentativa";

import { educatorContext } from "../../../../painel/_lib/context";

type Params = { params: Promise<{ tentativaId: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const result = await educatorContext();
    if (!result.ok) {
      return result.response;
    }
    const { context } = result;
    const { tentativaId } = await params;
    const body = (await request.json().catch(() => ({}))) as { questionId?: unknown; feedback?: unknown; reviewed?: unknown };
    const questionId = typeof body.questionId === "string" ? body.questionId : "";

    // An educator corrects what the corrections list shows them: the
    // sitting that counts of their own members, in an evaluation that is
    // published and still assigned.
    const tentativa =
      isObjectId(tentativaId) && questionId
        ? (await tentativasQueContam(await alcanceDe(context))).tentativas.find((item) => item._id.toString() === tentativaId)
        : null;
    if (!tentativa) {
      return jsonError("Resposta não encontrada", 404);
    }
    if (typeof body.reviewed !== "boolean") {
      return jsonError("Informe se a resposta foi revisada", 400);
    }

    const set: Record<string, unknown> = {
      "textReviews.$.reviewed": body.reviewed,
      "textReviews.$.gradedBy": context.session.fullName,
      "textReviews.$.gradedAt": new Date(),
    };
    if (typeof body.feedback === "string") {
      set["textReviews.$.feedback"] = body.feedback.trim().slice(0, 5000);
    }

    const updated = await HjAvaliacaoTentativa.updateOne({ _id: tentativa._id, "textReviews.questionId": questionId }, { $set: set });
    if (updated.matchedCount === 0) {
      return jsonError("Resposta não encontrada", 404);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError("Erro ao revisar resposta", error, "Não foi possível salvar a revisão");
  }
}
