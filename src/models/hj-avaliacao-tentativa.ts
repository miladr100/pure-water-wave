import { Schema, model, models, type InferSchemaType } from "mongoose";

const revisaoSchema = new Schema(
  {
    questionId: { type: String, required: true },
    questionText: { type: String, default: "" },
    reflection: { type: Boolean, default: false },
    answer: { type: String, default: "" },
    reviewed: { type: Boolean, default: false },
    feedback: { type: String, default: "" },
    gradedBy: { type: String, default: "" },
    gradedAt: { type: Date, default: null },
  },
  { _id: false },
);

// Uma linha por envio. `examSnapshot` congela a avaliação como estava na
// hora, para o resultado continuar legível depois de alguém editar as
// perguntas.
const hjAvaliacaoTentativaSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "AcademyUser", required: true, index: true },
    avaliacaoId: { type: Schema.Types.ObjectId, ref: "HjAvaliacao", required: true, index: true },
    scorePct: { type: Number, required: true },
    mcCorrect: { type: Number, required: true },
    mcTotal: { type: Number, required: true },
    passed: { type: Boolean, default: false },
    answers: { type: Schema.Types.Mixed, default: () => ({}) },
    detail: { type: Schema.Types.Mixed, default: () => ({}) },
    examSnapshot: { type: Schema.Types.Mixed, default: null },
    textReviews: { type: [revisaoSchema], default: [] },
  },
  { timestamps: true, collection: "hj_avaliacao_tentativas" },
);

hjAvaliacaoTentativaSchema.index({ userId: 1, avaliacaoId: 1, createdAt: -1 });

export type HjAvaliacaoTentativaDocument = InferSchemaType<typeof hjAvaliacaoTentativaSchema>;

if (models.HjAvaliacaoTentativa) {
  delete models.HjAvaliacaoTentativa;
}

export const HjAvaliacaoTentativa = model("HjAvaliacaoTentativa", hjAvaliacaoTentativaSchema, "hj_avaliacao_tentativas");
