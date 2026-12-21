import { NextResponse } from "next/server";

import { serverError } from "@/lib/academy/http";
import { melhorTentativa, resumoDe, type AvaliacaoDoc, type TentativaDoc, temNota } from "@/lib/avaliacoes/server";
import type { MinhaAvaliacao, MinhasAvaliacoes } from "@/lib/avaliacoes/types";
import { HjAvaliacao } from "@/models/hj-avaliacao";
import { HjAvaliacaoAtribuicao } from "@/models/hj-avaliacao-atribuicao";
import { HjAvaliacaoTentativa } from "@/models/hj-avaliacao-tentativa";

import { panelContext } from "../_lib/context";

// The evaluations a member was given: the ones still to do first.
export async function GET() {
  try {
    const result = await panelContext();
    if (!result.ok) {
      return result.response;
    }
    const userId = result.context.user._id;

    const atribuicoes = await HjAvaliacaoAtribuicao.find({ userId, estado: "ativa" }).select("avaliacaoId updatedAt novaTentativa").lean();
    const ids = atribuicoes.map((atribuicao) => atribuicao.avaliacaoId);
    const [docs, tentativas] = await Promise.all([
      HjAvaliacao.find({ _id: { $in: ids }, publicada: true }).lean() as Promise<AvaliacaoDoc[]>,
      HjAvaliacaoTentativa.find({ userId, avaliacaoId: { $in: ids } }).sort({ createdAt: -1 }).lean() as Promise<TentativaDoc[]>,
    ]);
    const atribuidaEm = new Map(atribuicoes.map((atribuicao) => [atribuicao.avaliacaoId.toString(), atribuicao.updatedAt as Date]));

    const refazer = new Set(atribuicoes.filter((atribuicao) => atribuicao.novaTentativa).map((atribuicao) => atribuicao.avaliacaoId.toString()));

    const avaliacoes: MinhaAvaliacao[] = docs.map((doc) => {
      const id = doc._id.toString();
      const melhor = melhorTentativa(tentativas.filter((tentativa) => tentativa.avaliacaoId.toString() === id));
      return {
        id,
        titulo: doc.titulo,
        descricao: doc.descricao ?? "",
        questionCount: doc.questions.length,
        temNota: temNota(doc),
        passThreshold: doc.passThreshold,
        permiteRefazer: Boolean(doc.permiteRefazer),
        atribuidaEm: (atribuidaEm.get(id) ?? new Date()).toISOString(),
        resultado: melhor ? resumoDe(melhor) : null,
        refazer: melhor !== null && refazer.has(id),
      };
    });
    avaliacoes.sort(
      (a, b) => Number(a.resultado !== null && !a.refazer) - Number(b.resultado !== null && !b.refazer) || b.atribuidaEm.localeCompare(a.atribuidaEm),
    );

    const body: MinhasAvaliacoes = { avaliacoes };
    return NextResponse.json(body);
  } catch (error) {
    return serverError("Erro ao listar avaliações", error, "Não foi possível carregar as avaliações");
  }
}
