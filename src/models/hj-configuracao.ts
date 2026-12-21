import { Schema, model, models, type InferSchemaType } from "mongoose";

import { MODULO_ACADEMIA_MODOS, MODULO_TESTEMUNHO_MODOS } from "@/lib/hj/types";

// The panel's one settings document (docs/painel/decisoes-pendentes.md).
// It holds the modules' switches. Testimony: shown to members only while
// a testimony drive runs (Milad's feature flag, 13/11/2026), or forced on
// or off by the administrator. Academy: on or off for everyone.
const hjConfiguracaoSchema = new Schema(
  {
    chave: { type: String, default: "painel", unique: true },
    modulos: {
      type: new Schema(
        {
          testemunho: { type: String, enum: MODULO_TESTEMUNHO_MODOS, default: "auto" },
          academia: { type: String, enum: MODULO_ACADEMIA_MODOS, default: "oculto" },
        },
        { _id: false },
      ),
      default: () => ({ testemunho: "auto", academia: "oculto" }),
    },
  },
  { timestamps: true, collection: "hj_configuracoes" },
);

export type HjConfiguracaoDocument = InferSchemaType<typeof hjConfiguracaoSchema>;

if (models.HjConfiguracao) {
  delete models.HjConfiguracao;
}

export const HjConfiguracao = model("HjConfiguracao", hjConfiguracaoSchema, "hj_configuracoes");

export async function hjConfiguracao() {
  const doc = await HjConfiguracao.findOneAndUpdate({ chave: "painel" }, { $setOnInsert: { chave: "painel" } }, { upsert: true, new: true }).lean();
  return { modulos: { testemunho: doc?.modulos?.testemunho ?? "auto", academia: doc?.modulos?.academia ?? "oculto" } } as {
    modulos: { testemunho: (typeof MODULO_TESTEMUNHO_MODOS)[number]; academia: (typeof MODULO_ACADEMIA_MODOS)[number] };
  };
}
