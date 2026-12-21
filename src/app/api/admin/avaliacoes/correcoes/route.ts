import { NextResponse } from "next/server";

import { serverError } from "@/lib/academy/http";
import type { AdminGradingRow } from "@/lib/academy/types";
import { alcanceDe, pendentes, tentativasQueContam } from "@/lib/avaliacoes/server";

import { educatorContext } from "../../../painel/_lib/context";

// The written answers waiting to be read, from the members the person
// follows. `?todas=1` brings the ones already read as well, so a review
// marked by mistake can be changed or undone.
export async function GET(request: Request) {
  try {
    const result = await educatorContext();
    if (!result.ok) {
      return result.response;
    }
    const alcance = await alcanceDe(result.context);
    const todas = new URL(request.url).searchParams.get("todas") === "1";

    const contam = await tentativasQueContam(alcance);
    const tituloDe = contam.tituloDe;
    const tentativas = contam.tentativas
      .filter((tentativa) => (todas ? (tentativa.textReviews ?? []).some((review) => review.answer?.trim()) : pendentes(tentativa) > 0))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 200);
    const nomeDe = new Map(alcance.membros.map((membro) => [membro._id.toString(), membro.fullName ?? ""]));

    const rows: AdminGradingRow[] = tentativas.map((tentativa) => ({
      attemptId: tentativa._id.toString(),
      studentId: tentativa.userId.toString(),
      studentName: nomeDe.get(tentativa.userId.toString()) ?? "",
      courseTitle: "",
      examLabel: tituloDe.get(tentativa.avaliacaoId.toString()) ?? "",
      submittedAt: tentativa.createdAt.toISOString(),
      reviews: (tentativa.textReviews ?? [])
        .filter((review) => !review.reflection || Boolean(review.answer?.trim()))
        .map((review) => ({
        questionId: review.questionId,
        questionText: review.questionText ?? "",
        reflection: Boolean(review.reflection),
        answer: review.answer ?? "",
        reviewed: Boolean(review.reviewed),
        feedback: review.feedback ?? "",
        gradedBy: review.gradedBy ?? "",
        gradedAt: review.gradedAt ? review.gradedAt.toISOString() : null,
      })),
    }));

    return NextResponse.json({ rows });
  } catch (error) {
    return serverError("Erro ao listar correções", error, "Não foi possível carregar as correções");
  }
}
