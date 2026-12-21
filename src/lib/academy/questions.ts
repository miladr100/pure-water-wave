import { Types } from "mongoose";

import { normalizeLocalized, type Localized } from "@/lib/academy/localized";
import type { AdminExam } from "@/lib/academy/types";
import { QUESTION_TYPES, type QuestionType } from "@/models/exam";

// The questions of an exam as the editor reads and writes them. Shared by
// the academy's review activities and by the evaluations.

export type QuestionDoc = {
  _id: Types.ObjectId;
  qtype: QuestionType;
  text: Localized;
  statementIsTrue?: boolean;
  explanation?: Localized;
  options?: { _id: Types.ObjectId; text: Localized; correct?: boolean }[];
};

export function adminQuestions(questions: QuestionDoc[]): AdminExam["questions"] {
  return questions.map((question) => ({
    id: question._id.toString(),
    qtype: question.qtype,
    text: question.text,
    statementIsTrue: Boolean(question.statementIsTrue),
    explanation: question.explanation ?? { pt: "", en: "", es: "" },
    options: (question.options ?? []).map((option) => ({
      id: option._id.toString(),
      text: option.text,
      correct: Boolean(option.correct),
    })),
  }));
}

type QuestionInput = Partial<AdminExam["questions"][number]> & {
  options?: Partial<AdminExam["questions"][number]["options"][number]>[];
};

const isQuestionType = (value: unknown): value is QuestionType =>
  typeof value === "string" && (QUESTION_TYPES as readonly string[]).includes(value);

// Rebuilds the question list, keeping the `_id` of every question and option
// the exam already had so earlier attempts (and their answers keyed by id)
// still line up. Returns the human message of the first problem found.
export function buildQuestions(
  input: unknown,
  existing: QuestionDoc[],
): { error: string; questions?: undefined } | { error?: undefined; questions: unknown[] } {
  if (!Array.isArray(input)) {
    return { error: "Perguntas inválidas" };
  }

  const knownQuestions = new Map(existing.map((question) => [question._id.toString(), question]));
  const questions = [];

  for (const [index, raw] of (input as QuestionInput[]).entries()) {
    const position = index + 1;
    if (!raw || !isQuestionType(raw.qtype)) {
      return { error: `Pergunta ${position}: tipo inválido` };
    }

    const text = normalizeLocalized(raw.text);
    if (!text.pt) {
      return { error: `Pergunta ${position}: informe o enunciado em português` };
    }

    const known = typeof raw.id === "string" ? knownQuestions.get(raw.id) : undefined;
    const knownOptions = new Map((known?.options ?? []).map((option) => [option._id.toString(), option]));
    const isChoice = raw.qtype === "single" || raw.qtype === "multi";
    const rawOptions = Array.isArray(raw.options) ? raw.options : [];

    if (!isChoice && rawOptions.length > 0) {
      return { error: `Pergunta ${position}: este tipo não tem alternativas` };
    }

    const options = [];
    for (const option of rawOptions) {
      const optionText = normalizeLocalized(option?.text);
      if (!optionText.pt) {
        return { error: `Pergunta ${position}: alternativa sem texto em português` };
      }
      const keep = typeof option.id === "string" && knownOptions.has(option.id);
      options.push({
        _id: keep ? new Types.ObjectId(option.id) : new Types.ObjectId(),
        text: optionText,
        correct: Boolean(option.correct),
      });
    }

    if (isChoice) {
      const correct = options.filter((option) => option.correct).length;
      if (options.length < 2) {
        return { error: `Pergunta ${position}: informe pelo menos duas alternativas` };
      }
      if (raw.qtype === "single" && correct !== 1) {
        return { error: `Pergunta ${position}: marque exatamente uma alternativa correta` };
      }
      if (raw.qtype === "multi" && correct < 1) {
        return { error: `Pergunta ${position}: marque pelo menos uma alternativa correta` };
      }
    }

    questions.push({
      _id: known ? known._id : new Types.ObjectId(),
      qtype: raw.qtype,
      text,
      statementIsTrue: raw.qtype === "truefalse" ? Boolean(raw.statementIsTrue) : false,
      explanation: normalizeLocalized(raw.explanation),
      options,
    });
  }

  return { questions };
}
