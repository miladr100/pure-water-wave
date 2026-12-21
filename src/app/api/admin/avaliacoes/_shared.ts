import { isObjectId, jsonError } from "@/lib/academy/http";
import type { AvaliacaoDoc } from "@/lib/avaliacoes/server";
import type { PanelContext } from "@/lib/hj/data";
import { HjAvaliacao } from "@/models/hj-avaliacao";

// An educator only ever meets published evaluations: a draft belongs to
// the administrators who are still writing it.
export async function avaliacaoPara(context: PanelContext, id: string) {
  const avaliacao = isObjectId(id) ? ((await HjAvaliacao.findById(id).lean()) as AvaliacaoDoc | null) : null;
  if (!avaliacao || (!avaliacao.publicada && !context.papeis.administrador)) {
    return { ok: false as const, response: jsonError("Avaliação não encontrada", 404, { code: "NOT_FOUND" }) };
  }
  return { ok: true as const, avaliacao };
}
