import { NextResponse } from "next/server";
import { isObjectId, jsonError, serverError, withDb } from "@/lib/academy/http";
import { buildQuestions } from "@/lib/academy/questions";
import { requireTutorSession } from "@/lib/academy/require-session";
import { Exam } from "@/models/exam";
import { ExamAttempt } from "@/models/exam-attempt";

import { adminExam, type ExamFullDoc } from "../../_lib/serialize";

type Params = { params: Promise<{ id: string }> };

type PatchBody = {
  passThreshold?: unknown;
  requiredToAdvance?: unknown;
  questions?: unknown;
};

export async function PATCH(request: Request, { params }: Params) {
  try {
    const session = await requireTutorSession();
    if (!session) {
      return jsonError("Não autorizado", 403);
    }

    const dbError = await withDb();
    if (dbError) {
      return dbError;
    }

    const { id } = await params;
    const exam = isObjectId(id) ? ((await Exam.findById(id).lean()) as ExamFullDoc | null) : null;
    if (!exam) {
      return jsonError("Atividade não encontrada", 404);
    }

    const body = (await request.json().catch(() => ({}))) as PatchBody;
    const update: Record<string, unknown> = {};

    if (body.passThreshold !== undefined) {
      const threshold = Number(body.passThreshold);
      if (!Number.isFinite(threshold) || threshold < 0 || threshold > 100) {
        return jsonError("Nota mínima inválida", 400);
      }
      update.passThreshold = Math.round(threshold);
    }

    if (typeof body.requiredToAdvance === "boolean") {
      update.requiredToAdvance = body.requiredToAdvance;
    }

    if (body.questions !== undefined) {
      const built = buildQuestions(body.questions, exam.questions);
      if (built.error !== undefined) {
        return jsonError(built.error, 400, { code: "invalid_questions" });
      }
      update.questions = built.questions;
    }

    await Exam.updateOne({ _id: exam._id }, { $set: update });

    const [saved, attemptCount] = await Promise.all([
      Exam.findById(exam._id).lean() as Promise<ExamFullDoc>,
      ExamAttempt.countDocuments({ examId: exam._id }),
    ]);

    return NextResponse.json({ exam: adminExam(saved, attemptCount) });
  } catch (error) {
    return serverError("Erro ao atualizar atividade", error, "Não foi possível atualizar a atividade");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const session = await requireTutorSession();
    if (!session) {
      return jsonError("Não autorizado", 403);
    }

    const dbError = await withDb();
    if (dbError) {
      return dbError;
    }

    const { id } = await params;
    const exam = isObjectId(id) ? await Exam.findById(id).select("_id").lean() : null;
    if (!exam) {
      return jsonError("Atividade não encontrada", 404);
    }

    if (await ExamAttempt.exists({ examId: exam._id })) {
      return jsonError("Há alunos que já responderam esta atividade.", 409, { code: "has_attempts" });
    }

    await Exam.deleteOne({ _id: exam._id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError("Erro ao excluir atividade", error, "Não foi possível excluir a atividade");
  }
}
