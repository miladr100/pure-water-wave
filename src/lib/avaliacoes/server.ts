import { Types } from "mongoose";

import type { ExamDocLike } from "@/lib/academy/grading";
import type { QuestionDoc } from "@/lib/academy/questions";
import { sanitizeExam, type AttemptDocLike } from "@/lib/academy/serialize";
import type { AttemptResult, StudentExam } from "@/lib/academy/types";
import type { ResultadoResumo } from "@/lib/avaliacoes/types";
import type { EquipeDoc, PanelContext } from "@/lib/hj/data";
import type { UserLanguage } from "@/lib/user-languages";
import { AcademyUser } from "@/models/academy-user";
import { HjAvaliacao } from "@/models/hj-avaliacao";
import { HjAvaliacaoAtribuicao } from "@/models/hj-avaliacao-atribuicao";
import { HjAvaliacaoTentativa } from "@/models/hj-avaliacao-tentativa";
import { HjEquipe } from "@/models/hj-equipe";
import { HjProjeto } from "@/models/hj-projeto";

export type AvaliacaoDoc = {
  _id: Types.ObjectId;
  titulo: string;
  descricao?: string;
  passThreshold: number;
  permiteRefazer?: boolean;
  publicada?: boolean;
  questions: QuestionDoc[];
  createdAt?: Date;
};

export type TentativaDoc = Omit<AttemptDocLike, "textReviews"> & {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  avaliacaoId: Types.ObjectId;
  createdAt: Date;
  textReviews?: (NonNullable<AttemptDocLike["textReviews"]>[number] & { questionText?: string; answer?: string })[];
};

export type MembroDoc = {
  _id: Types.ObjectId;
  fullName?: string;
  assignedTutorId?: Types.ObjectId | null;
  hj?: { perfil?: { programa?: string | null; turma?: string } } | null;
};

// The grading and the exam screen were written for the academy's review
// activities; an evaluation goes through them as an activity with no
// course behind it.
// Written answers are read, not scored: an evaluation made only of them
// has no score and no pass mark.
export const comNotaQ = (question: { qtype: string }) => question.qtype !== "text" && question.qtype !== "reflection";
export const temNota = (avaliacao: { questions: { qtype: string }[] }) => avaliacao.questions.some(comNotaQ);

export function comoProva(avaliacao: AvaliacaoDoc): ExamDocLike {
  return {
    _id: avaliacao._id,
    scope: "final",
    passThreshold: avaliacao.passThreshold,
    requiredToAdvance: false,
    questions: avaliacao.questions,
  };
}

export function provaDoMembro(avaliacao: AvaliacaoDoc, language: UserLanguage): StudentExam {
  return {
    ...sanitizeExam(comoProva(avaliacao), language),
    courseSlug: "",
    courseTitle: avaliacao.titulo,
    moduleNumber: null,
    moduleTitle: null,
    unlocked: true,
    lockReason: null,
  };
}

// The attempt that counts: a pass over a fail, then the higher score; rows
// arrive newest first, so a tie keeps the most recent.
export function melhorTentativa<T extends { passed: boolean; scorePct: number }>(tentativas: T[]): T | null {
  let melhor: T | null = null;
  for (const tentativa of tentativas) {
    if (!melhor || (tentativa.passed && !melhor.passed) || (tentativa.passed === melhor.passed && tentativa.scorePct > melhor.scorePct)) {
      melhor = tentativa;
    }
  }
  return melhor;
}

// Where a sitting stands among the member's own, oldest first: its number,
// how many there are and which one counts.
// `tentativas` comes newest first, the order every reader of the best
// sitting uses, so a tie is settled the same way everywhere.
export function lugarDaTentativa<T extends { _id: unknown; passed: boolean; scorePct: number; createdAt?: Date | null }>(
  tentativas: T[],
  mostrada: { _id: unknown },
) {
  const emOrdem = [...tentativas].sort((a, b) => (a.createdAt?.getTime() ?? 0) - (b.createdAt?.getTime() ?? 0));
  const melhor = melhorTentativa(tentativas);
  const numero = (alvo: { _id: unknown }) => emOrdem.findIndex((tentativa) => String(tentativa._id) === String(alvo._id)) + 1;
  return { number: numero(mostrada), total: emOrdem.length, counting: melhor ? numero(melhor) : 0, countingPct: melhor?.scorePct ?? 0 };
}

// What a member reads of their own sitting: which answers were right, and
// never the right option of a question they missed. An evaluation can be
// opened again (by its own rule or by an educator), and a key seen once
// would answer the second sitting.
export function semGabarito(result: AttemptResult): AttemptResult {
  const certas = Object.entries(result.detail).filter(([, value]) => value === true).map(([id]) => id);
  return {
    ...result,
    correct: Object.fromEntries(certas.map((id) => [id, result.correct[id] ?? []])),
    explanations: Object.fromEntries(certas.filter((id) => result.explanations[id]).map((id) => [id, result.explanations[id]])),
  };
}

// Written answers still to be read. A reflection counts too once the
// member wrote something: the educator reads it and marks it, with or
// without a comment. One left blank asks nothing of anyone.
export const pendentes = (tentativa: Pick<TentativaDoc, "textReviews">) =>
  (tentativa.textReviews ?? []).filter((revisao) => !revisao.reviewed && (!revisao.reflection || Boolean(revisao.answer?.trim()))).length;

export function resumoDe(tentativa: TentativaDoc): ResultadoResumo {
  return {
    tentativaId: tentativa._id.toString(),
    scorePct: tentativa.scorePct,
    passed: tentativa.passed,
    semNota: tentativa.mcTotal === 0,
    pendingReviewCount: pendentes(tentativa),
    submittedAt: tentativa.createdAt.toISOString(),
  };
}

// Whose evaluations a person follows. An administrator follows every
// member; an educator, the members of the teams they look after in the
// active projects and the members assigned to them one by one.
export type Alcance = {
  todos: boolean;
  membros: MembroDoc[];
  ids: Set<string>;
  // the member's team in an active project, for the lists
  equipeDe: Map<string, string>;
};

export async function alcanceDe(context: PanelContext): Promise<Alcance> {
  const ativos = await HjProjeto.find({ ativo: true }).select("_id").lean();
  const equipes = (await HjEquipe.find({ projetoId: { $in: ativos.map((projeto) => projeto._id) } })
    .select("nome educadorId membroIds")
    .lean()) as Pick<EquipeDoc, "_id" | "nome" | "educadorId" | "membroIds">[];

  const equipeDe = new Map<string, string>();
  const minhas = new Set<string>();
  for (const equipe of equipes) {
    const minha = String(equipe.educadorId ?? "") === context.user._id.toString();
    for (const membroId of equipe.membroIds) {
      const id = membroId.toString();
      if (!equipeDe.has(id)) {
        equipeDe.set(id, equipe.nome);
      }
      if (minha) {
        minhas.add(id);
      }
    }
  }

  const todos = context.papeis.administrador;
  const campos = "fullName assignedTutorId hj.perfil.programa hj.perfil.turma";
  const membros = (await AcademyUser.find(
    todos
      ? { role: "student" }
      : {
          role: "student",
          $or: [
            { _id: { $in: [...minhas].map((id) => new Types.ObjectId(id)) } },
            { assignedTutorId: context.user._id },
          ],
        },
  )
    .select(campos)
    .lean()) as MembroDoc[];

  membros.sort((a, b) => (a.fullName ?? "").localeCompare(b.fullName ?? "", "pt", { sensitivity: "base" }));
  return { todos, membros, ids: new Set(membros.map((membro) => membro._id.toString())), equipeDe };
}

export const grupoDe = (membro: MembroDoc, alcance: Alcance) =>
  [alcance.equipeDe.get(membro._id.toString()), membro.hj?.perfil?.programa, membro.hj?.perfil?.turma]
    .filter((parte, index, partes) => parte && !partes.slice(0, index).some((antes) => antes === parte))
    .join(" · ");

// For a set of evaluations: who has each one assigned (within reach) and
// what they sent, newest first.
export type Andamento = { atribuidos: string[]; tentativas: Map<string, TentativaDoc[]> };

export async function andamentoDe(avaliacaoIds: Types.ObjectId[], alcance: Alcance): Promise<Map<string, Andamento>> {
  const andamento = new Map<string, Andamento>(
    avaliacaoIds.map((id) => [id.toString(), { atribuidos: [], tentativas: new Map() }]),
  );
  if (avaliacaoIds.length === 0) {
    return andamento;
  }

  const atribuicoes = await HjAvaliacaoAtribuicao.find({ avaliacaoId: { $in: avaliacaoIds }, estado: "ativa" })
    .select("avaliacaoId userId")
    .lean();
  const membros = new Set<string>();
  for (const atribuicao of atribuicoes) {
    const userId = atribuicao.userId.toString();
    if (alcance.ids.has(userId)) {
      andamento.get(atribuicao.avaliacaoId.toString())?.atribuidos.push(userId);
      membros.add(userId);
    }
  }

  const tentativas = (await HjAvaliacaoTentativa.find({
    avaliacaoId: { $in: avaliacaoIds },
    userId: { $in: [...membros].map((id) => new Types.ObjectId(id)) },
  })
    .sort({ createdAt: -1 })
    .lean()) as TentativaDoc[];
  for (const tentativa of tentativas) {
    const linha = andamento.get(tentativa.avaliacaoId.toString());
    const userId = tentativa.userId.toString();
    if (!linha || !linha.atribuidos.includes(userId)) {
      continue;
    }
    const lista = linha.tentativas.get(userId);
    if (lista) {
      lista.push(tentativa);
    } else {
      linha.tentativas.set(userId, [tentativa]);
    }
  }
  return andamento;
}

// The sittings an educator corrects: of each member they follow, the one
// that counts, in the evaluations that are published and still assigned.
// It is the sitting the member reads, so a comment written here is a
// comment the member sees.
export async function tentativasQueContam(alcance: Alcance) {
  const avaliacoes = (await HjAvaliacao.find({ publicada: true }).select("titulo").lean()) as Pick<AvaliacaoDoc, "_id" | "titulo">[];
  const andamento = await andamentoDe(avaliacoes.map((avaliacao) => avaliacao._id), alcance);
  const tituloDe = new Map(avaliacoes.map((avaliacao) => [avaliacao._id.toString(), avaliacao.titulo]));
  const tentativas: TentativaDoc[] = [];
  for (const linha of andamento.values()) {
    for (const lista of linha.tentativas.values()) {
      const melhor = melhorTentativa(lista);
      if (melhor) {
        tentativas.push(melhor);
      }
    }
  }
  return { tentativas, tituloDe };
}

// What was sent must fit the questions: an option that exists, once, and
// one option only where one is asked for. Answers to questions the
// evaluation does not have (one removed meanwhile) are dropped.
export function respostasParaAsPerguntas(
  avaliacao: AvaliacaoDoc,
  answers: Record<string, number[] | string>,
): Record<string, number[] | string> | null {
  const validas: Record<string, number[] | string> = {};
  for (const question of avaliacao.questions) {
    const id = question._id.toString();
    const answer = answers[id];
    if (answer === undefined) {
      continue;
    }
    const escrita = question.qtype === "text" || question.qtype === "reflection";
    if (escrita) {
      if (typeof answer !== "string") {
        return null;
      }
      validas[id] = answer;
      continue;
    }
    const opcoes = question.qtype === "truefalse" ? 2 : (question.options ?? []).length;
    if (
      !Array.isArray(answer) ||
      answer.some((index) => index < 0 || index >= opcoes) ||
      new Set(answer).size !== answer.length ||
      (question.qtype !== "multi" && answer.length > 1)
    ) {
      return null;
    }
    validas[id] = answer;
  }
  return validas;
}

export function normalizeAnswers(input: unknown): Record<string, number[] | string> | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return null;
  }
  const answers: Record<string, number[] | string> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (typeof value === "string") {
      answers[key] = value;
    } else if (Array.isArray(value)) {
      answers[key] = value.filter((item): item is number => Number.isInteger(item));
    }
  }
  return answers;
}
