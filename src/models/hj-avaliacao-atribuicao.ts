import { Schema, model, models, type InferSchemaType } from "mongoose";

export const ATRIBUICAO_ESTADOS = ["ativa", "cancelada"] as const;

// Quem deve fazer uma avaliação. Tirar a atribuição cancela a linha em vez
// de apagá-la: as tentativas do membro ficam, e atribuir de novo as traz
// de volta.
const hjAvaliacaoAtribuicaoSchema = new Schema(
  {
    avaliacaoId: { type: Schema.Types.ObjectId, ref: "HjAvaliacao", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "AcademyUser", required: true, index: true },
    atribuidoPor: { type: Schema.Types.ObjectId, ref: "AcademyUser", default: null },
    estado: { type: String, enum: ATRIBUICAO_ESTADOS, default: "ativa" },
    // Um educador pediu que o membro refaça uma avaliação de tentativa
    // única. Vale para uma tentativa: enviar as respostas apaga o pedido.
    novaTentativa: { type: Boolean, default: false },
    // Quantas vezes o membro enviou a avaliação. É por aqui que um envio
    // reserva a sua vez: dois envios ao mesmo tempo não passam os dois.
    envios: { type: Number, default: 0 },
    novaTentativaPor: { type: Schema.Types.ObjectId, ref: "AcademyUser", default: null },
  },
  { timestamps: true, collection: "hj_avaliacao_atribuicoes" },
);

hjAvaliacaoAtribuicaoSchema.index({ avaliacaoId: 1, userId: 1 }, { unique: true });

export type HjAvaliacaoAtribuicaoDocument = InferSchemaType<typeof hjAvaliacaoAtribuicaoSchema>;

if (models.HjAvaliacaoAtribuicao) {
  delete models.HjAvaliacaoAtribuicao;
}

export const HjAvaliacaoAtribuicao = model("HjAvaliacaoAtribuicao", hjAvaliacaoAtribuicaoSchema, "hj_avaliacao_atribuicoes");
