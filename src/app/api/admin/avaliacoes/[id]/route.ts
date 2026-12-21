import { NextResponse } from "next/server";
import type { Types } from "mongoose";

import { jsonError, serverError } from "@/lib/academy/http";
import { adminQuestions, buildQuestions } from "@/lib/academy/questions";
import { alcanceDe, type AvaliacaoDoc, temNota } from "@/lib/avaliacoes/server";
import type { AvaliacaoAdmin, AvaliacaoBody } from "@/lib/avaliacoes/types";
import { HjAvaliacao } from "@/models/hj-avaliacao";
import { HjAvaliacaoAtribuicao } from "@/models/hj-avaliacao-atribuicao";
import { HjAvaliacaoTentativa } from "@/models/hj-avaliacao-tentativa";

import { adminContext, educatorContext, textField } from "../../../painel/_lib/context";
import { avaliacaoPara } from "../_shared";

type Params = { params: Promise<{ id: string }> };

// `membros`: the members whose sittings are counted (an educator's own);
// null counts everyone's.
async function shape(avaliacao: AvaliacaoDoc, podeEditar: boolean, membros: Types.ObjectId[] | null = null): Promise<AvaliacaoAdmin> {
  return {
    podeEditar,
    avaliacao: {
      id: avaliacao._id.toString(),
      titulo: avaliacao.titulo,
      descricao: avaliacao.descricao ?? "",
      passThreshold: avaliacao.passThreshold,
      permiteRefazer: Boolean(avaliacao.permiteRefazer),
      publicada: Boolean(avaliacao.publicada),
      questionCount: avaliacao.questions.length,
        temNota: temNota(avaliacao),
      tentativas: await HjAvaliacaoTentativa.countDocuments({
        avaliacaoId: avaliacao._id,
        ...(membros ? { userId: { $in: membros } } : {}),
      }),
      questions: podeEditar ? adminQuestions(avaliacao.questions) : null,
    },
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
    const admin = result.context.papeis.administrador;
    const membros = admin ? null : (await alcanceDe(result.context)).membros.map((membro) => membro._id);
    return NextResponse.json(await shape(found.avaliacao, admin, membros));
  } catch (error) {
    return serverError("Erro ao carregar avaliação", error, "Não foi possível carregar a avaliação");
  }
}

// Only administrators write an evaluation: its text, its rules and its
// questions (the answer key included).
export async function PATCH(request: Request, { params }: Params) {
  try {
    const result = await adminContext();
    if (!result.ok) {
      return result.response;
    }
    const found = await avaliacaoPara(result.context, (await params).id);
    if (!found.ok) {
      return found.response;
    }
    const { avaliacao } = found;

    const body = (await request.json().catch(() => ({}))) as AvaliacaoBody;
    const update: Record<string, unknown> = {};

    if (body.titulo !== undefined) {
      const titulo = textField(body.titulo, 160);
      if (!titulo) {
        return jsonError("Informe o título da avaliação", 400, { code: "TITLE_REQUIRED" });
      }
      update.titulo = titulo;
    }
    if (body.descricao !== undefined) {
      update.descricao = textField(body.descricao, 2000);
    }
    if (body.passThreshold !== undefined) {
      // a number, whole, typed by someone: an empty field is not zero
      const threshold = body.passThreshold as unknown;
      if (typeof threshold !== "number" || !Number.isInteger(threshold) || threshold < 0 || threshold > 100) {
        return jsonError("A nota mínima é um número inteiro de 0 a 100", 400, { code: "INVALID_THRESHOLD" });
      }
      update.passThreshold = threshold;
    }
    if (typeof body.permiteRefazer === "boolean") {
      update.permiteRefazer = body.permiteRefazer;
    }

    let questionCount = avaliacao.questions.length;
    if (body.questions !== undefined) {
      const built = buildQuestions(body.questions, avaliacao.questions);
      if (built.error !== undefined) {
        return jsonError(built.error, 400, { code: "invalid_questions" });
      }
      update.questions = built.questions;
      questionCount = built.questions.length;
    }

    if (typeof body.publicada === "boolean") {
      update.publicada = body.publicada;
    }
    // Members cannot be handed an evaluation with nothing to answer.
    if ((update.publicada ?? avaliacao.publicada) === true && questionCount === 0) {
      return jsonError("Escreva pelo menos uma pergunta antes de publicar", 409, { code: "NO_QUESTIONS" });
    }

    await HjAvaliacao.updateOne({ _id: avaliacao._id }, { $set: update });
    const saved = (await HjAvaliacao.findById(avaliacao._id).lean()) as AvaliacaoDoc;
    return NextResponse.json(await shape(saved, true));
  } catch (error) {
    return serverError("Erro ao salvar avaliação", error, "Não foi possível salvar a avaliação");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const result = await adminContext();
    if (!result.ok) {
      return result.response;
    }
    const found = await avaliacaoPara(result.context, (await params).id);
    if (!found.ok) {
      return found.response;
    }
    const { avaliacao } = found;

    // Results are a record of what a member understood: an evaluation that
    // has them is taken out of sight (unpublished), never erased.
    if (await HjAvaliacaoTentativa.exists({ avaliacaoId: avaliacao._id })) {
      return jsonError("Há membros que já responderam esta avaliação.", 409, { code: "HAS_ATTEMPTS" });
    }

    await HjAvaliacaoAtribuicao.deleteMany({ avaliacaoId: avaliacao._id });
    await HjAvaliacao.deleteOne({ _id: avaliacao._id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError("Erro ao excluir avaliação", error, "Não foi possível excluir a avaliação");
  }
}
