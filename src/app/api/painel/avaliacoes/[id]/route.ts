import { NextResponse } from "next/server";

import { examSnapshot, gradeExam } from "@/lib/academy/grading";
import { isObjectId, jsonError, serverError } from "@/lib/academy/http";
import { attemptResult } from "@/lib/academy/serialize";
import type { ExamResponse } from "@/lib/academy/types";
import {
  comoProva,
  lugarDaTentativa,
  melhorTentativa,
  normalizeAnswers,
  respostasParaAsPerguntas,
  provaDoMembro,
  semGabarito,
  type AvaliacaoDoc,
  type TentativaDoc,
} from "@/lib/avaliacoes/server";
import type { PanelContext } from "@/lib/hj/data";
import { HjAvaliacao } from "@/models/hj-avaliacao";
import { HjAvaliacaoAtribuicao } from "@/models/hj-avaliacao-atribuicao";
import { HjAvaliacaoTentativa } from "@/models/hj-avaliacao-tentativa";

import { panelContext } from "../../_lib/context";

type Params = { params: Promise<{ id: string }> };

// An evaluation exists for a member only while it is published and
// assigned to them.
async function minhaAvaliacao(context: PanelContext, id: string) {
  const avaliacao = isObjectId(id) ? ((await HjAvaliacao.findOne({ _id: id, publicada: true }).lean()) as AvaliacaoDoc | null) : null;
  const atribuicao =
    avaliacao && (await HjAvaliacaoAtribuicao.findOne({ avaliacaoId: avaliacao._id, userId: context.user._id, estado: "ativa" }));
  if (!avaliacao || !atribuicao) {
    return null;
  }
  const tentativas = (await HjAvaliacaoTentativa.find({ userId: context.user._id, avaliacaoId: avaliacao._id })
    .sort({ createdAt: -1 })
    .lean()) as TentativaDoc[];
  // sat once, unless the evaluation allows more or an educator asked this
  // member to try again
  const podeEnviar = tentativas.length === 0 || Boolean(avaliacao.permiteRefazer) || Boolean(atribuicao.novaTentativa);
  return { avaliacao, atribuicao, tentativas, podeEnviar };
}

const naoEncontrada = () => jsonError("Avaliação não encontrada", 404, { code: "NOT_FOUND" });

export async function GET(_request: Request, { params }: Params) {
  try {
    const result = await panelContext();
    if (!result.ok) {
      return result.response;
    }
    const { context } = result;
    const found = await minhaAvaliacao(context, (await params).id);
    if (!found) {
      return naoEncontrada();
    }
    const { avaliacao, tentativas, podeEnviar } = found;
    const melhor = melhorTentativa(tentativas);

    const body: ExamResponse = {
      exam: provaDoMembro(avaliacao, context.session.language),
      result: melhor ? semGabarito(attemptResult(melhor, context.session.language, avaliacao.passThreshold)) : null,
      next: {},
      canRetake: podeEnviar,
      singleAttempt: !avaliacao.permiteRefazer,
      description: avaliacao.descricao ?? "",
      ...(melhor ? { sitting: lugarDaTentativa(tentativas, melhor) } : {}),
    };
    return NextResponse.json(body);
  } catch (error) {
    return serverError("Erro ao carregar avaliação", error, "Não foi possível carregar a avaliação");
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const result = await panelContext();
    if (!result.ok) {
      return result.response;
    }
    const { context } = result;
    const found = await minhaAvaliacao(context, (await params).id);
    if (!found) {
      return naoEncontrada();
    }
    const { avaliacao, atribuicao, tentativas, podeEnviar } = found;

    if (!podeEnviar) {
      return jsonError("Esta avaliação só pode ser feita uma vez", 409, { code: "NO_RETAKES" });
    }

    const body = (await request.json().catch(() => null)) as { answers?: unknown } | null;
    const enviadas = normalizeAnswers(body?.answers);
    const answers = enviadas ? respostasParaAsPerguntas(avaliacao, enviadas) : null;
    if (!answers) {
      return jsonError("Respostas inválidas", 400, { code: "INVALID_ANSWERS" });
    }

    const prova = comoProva(avaliacao);
    const graded = gradeExam(prova, answers, context.session.language);
    if (!graded.ok) {
      return jsonError("Responda todas as perguntas", 400, { code: "unanswered_questions", missing: graded.missing });
    }

    // The sitting is claimed on the assignment before the answers are
    // stored, in one step: of two sends that arrive together (a double
    // click, two tabs) only one finds the assignment as it read it. The
    // educator's extra sitting is spent by the same step.
    const envios = atribuicao.envios ?? 0;
    const reservada = await HjAvaliacaoAtribuicao.findOneAndUpdate(
      {
        _id: atribuicao._id,
        estado: "ativa",
        envios: envios === 0 ? { $in: [0, null] } : envios,
        ...(avaliacao.permiteRefazer || tentativas.length === 0 ? {} : { novaTentativa: true }),
      },
      { $set: { envios: envios + 1, novaTentativa: false, novaTentativaPor: null } },
    ).lean();
    if (!reservada) {
      return jsonError("Esta avaliação já foi enviada", 409, { code: "NO_RETAKES" });
    }

    const tentativa = await HjAvaliacaoTentativa.create({
      userId: context.user._id,
      avaliacaoId: avaliacao._id,
      scorePct: graded.scorePct,
      mcCorrect: graded.mcCorrect,
      mcTotal: graded.mcTotal,
      passed: graded.passed,
      answers,
      detail: graded.detail,
      examSnapshot: examSnapshot(prova),
      textReviews: graded.textReviews,
    }).catch(async (error: unknown) => {
      // nothing was stored: the sitting goes back to the member
      await HjAvaliacaoAtribuicao.updateOne(
        { _id: atribuicao._id },
        { $set: { envios, novaTentativa: Boolean(atribuicao.novaTentativa), novaTentativaPor: atribuicao.novaTentativaPor ?? null } },
      );
      throw error;
    });

    return NextResponse.json(
      {
        result: semGabarito(attemptResult(tentativa.toObject() as TentativaDoc, context.session.language, avaliacao.passThreshold)),
        next: {},
        canRetake: Boolean(avaliacao.permiteRefazer),
        sitting: lugarDaTentativa([tentativa.toObject() as TentativaDoc, ...tentativas], tentativa),
      },
      { status: 201 },
    );
  } catch (error) {
    return serverError("Erro ao corrigir avaliação", error, "Não foi possível enviar as respostas");
  }
}
