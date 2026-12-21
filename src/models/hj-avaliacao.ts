import { Schema, model, models, type InferSchemaType } from "mongoose";

import { DEFAULT_PASS_THRESHOLD, questionSchema } from "@/models/exam";

// Uma avaliação: a prova de uma conferência. Não pertence a curso nenhum;
// um administrador escreve, um educador atribui aos membros. O documento
// guarda as respostas certas, por isso nunca vai inteiro para um membro.
const hjAvaliacaoSchema = new Schema(
  {
    titulo: { type: String, required: true, trim: true },
    descricao: { type: String, default: "" },
    passThreshold: { type: Number, default: DEFAULT_PASS_THRESHOLD, min: 0, max: 100 },
    // se o membro pode refazer depois de enviar
    permiteRefazer: { type: Boolean, default: false },
    publicada: { type: Boolean, default: false },
    questions: { type: [questionSchema], default: [] },
    criadoPor: { type: Schema.Types.ObjectId, ref: "AcademyUser", default: null },
  },
  { timestamps: true, collection: "hj_avaliacoes" },
);

export type HjAvaliacaoDocument = InferSchemaType<typeof hjAvaliacaoSchema>;

if (models.HjAvaliacao) {
  delete models.HjAvaliacao;
}

export const HjAvaliacao = model("HjAvaliacao", hjAvaliacaoSchema, "hj_avaliacoes");
