import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { examSnapshot, gradeExam } from "@/lib/academy/grading";
import { jsonError, serverError } from "@/lib/academy/http";
import { attemptResult } from "@/lib/academy/serialize";
import type { ExamResponse } from "@/lib/academy/types";
import { comoProva, normalizeAnswers, respostasParaAsPerguntas, provaDoMembro } from "@/lib/avaliacoes/server";

import { educatorContext } from "../../../../painel/_lib/context";
import { avaliacaoPara } from "../../_shared";

type Params = { params: Promise<{ id: string }> };

// The evaluation as a member meets it, for whoever writes or assigns it.
// A test run is graded like a member's and never stored.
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
    const body: ExamResponse = {
      exam: provaDoMembro(found.avaliacao, result.context.session.language),
      result: null,
      next: {},
      // a test run can always be run again, but it reads as a member's does
      canRetake: true,
      singleAttempt: !found.avaliacao.permiteRefazer,
      description: found.avaliacao.descricao ?? "",
    };
    return NextResponse.json(body);
  } catch (error) {
    return serverError("Erro ao carregar avaliação", error, "Não foi possível carregar a avaliação");
  }
}

export async function POST(request: Request, { params }: Params) {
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
    const prova = comoProva(found.avaliacao);

    const body = (await request.json().catch(() => null)) as { answers?: unknown } | null;
    const enviadas = normalizeAnswers(body?.answers);
    const answers = enviadas ? respostasParaAsPerguntas(found.avaliacao, enviadas) : null;
    if (!answers) {
      return jsonError("Respostas inválidas", 400, { code: "INVALID_ANSWERS" });
    }
    const graded = gradeExam(prova, answers, context.session.language);
    if (!graded.ok) {
      return jsonError("Responda todas as perguntas", 400, { code: "unanswered_questions", missing: graded.missing });
    }

    const preview = attemptResult(
      {
        _id: new Types.ObjectId(),
        createdAt: new Date(),
        scorePct: graded.scorePct,
        mcCorrect: graded.mcCorrect,
        mcTotal: graded.mcTotal,
        passed: graded.passed,
        answers,
        detail: graded.detail,
        examSnapshot: examSnapshot(prova),
        textReviews: graded.textReviews,
      },
      context.session.language,
      prova.passThreshold,
    );
    return NextResponse.json({ result: preview, next: {}, stored: false });
  } catch (error) {
    return serverError("Erro ao corrigir avaliação", error, "Não foi possível enviar as respostas");
  }
}
