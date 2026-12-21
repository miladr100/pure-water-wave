import { NextResponse } from "next/server";

import { serverError } from "@/lib/academy/http";
import { correctIndexes } from "@/lib/academy/grading";
import { pick } from "@/lib/academy/localized";
import { alcanceDe, andamentoDe, grupoDe, melhorTentativa, resumoDe } from "@/lib/avaliacoes/server";
import type { AvaliacaoResultados } from "@/lib/avaliacoes/types";
import { HjAvaliacaoAtribuicao } from "@/models/hj-avaliacao-atribuicao";

import { educatorContext } from "../../../../painel/_lib/context";
import { avaliacaoPara } from "../../_shared";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const result = await educatorContext();
    if (!result.ok) {
      return result.response;
    }
    const { context } = result;
    const found = await avaliacaoPara(context, (await params).id);
    if (!found.ok) {
      return found.response;
    }
    const { avaliacao } = found;

    const alcance = await alcanceDe(context);
    const linha = (await andamentoDe([avaliacao._id], alcance)).get(avaliacao._id.toString())!;
    const atribuidos = new Set(linha.atribuidos);

    const liberadas = new Set(
      (await HjAvaliacaoAtribuicao.find({ avaliacaoId: avaliacao._id, estado: "ativa", novaTentativa: true }).select("userId").lean()).map(
        (atribuicao) => atribuicao.userId.toString(),
      ),
    );

    const linhas: AvaliacaoResultados["linhas"] = alcance.membros
      .filter((membro) => atribuidos.has(membro._id.toString()))
      .map((membro) => {
        const tentativas = linha.tentativas.get(membro._id.toString()) ?? [];
        const melhor = melhorTentativa(tentativas);
        return {
          userId: membro._id.toString(),
          fullName: membro.fullName ?? "",
          grupo: grupoDe(membro, alcance),
          tentativas: tentativas.length,
          resultado: melhor ? resumoDe(melhor) : null,
          refazerLiberado: liberadas.has(membro._id.toString()),
        };
      });

    const feitas = linhas.filter((item) => item.resultado !== null);
    const melhores = linha.atribuidos
      .map((userId) => melhorTentativa(linha.tentativas.get(userId) ?? []))
      .filter((tentativa) => tentativa !== null);

    // Which questions the group got right: where the conference landed
    // and where it did not.
    const perguntas: AvaliacaoResultados["perguntas"] = avaliacao.questions
      .filter((question) => question.qtype === "single" || question.qtype === "multi" || question.qtype === "truefalse")
      .map((question) => {
        const id = question._id.toString();
        // read with the key as it stands today: a key corrected after the
        // sittings shows here, though each sitting keeps the score it got
        const certas = correctIndexes(question).sort().join(",");
        const dadas = melhores
          .map((tentativa) => tentativa.answers?.[id])
          .filter((answer): answer is number[] => Array.isArray(answer));
        return {
          id,
          texto: pick(question.text, context.session.language),
          acertos: dadas.filter((answer) => [...answer].sort().join(",") === certas).length,
          respostas: dadas.length,
        };
      });

    const comNota = feitas.filter((item) => !item.resultado!.semNota);
    const body: AvaliacaoResultados = {
      resumo: {
        atribuidos: linhas.length,
        feitas: feitas.length,
        // a sitting of written answers only has no score: it is done, not passed
        comNota: comNota.length,
        aprovados: comNota.filter((item) => item.resultado!.passed).length,
        mediaPct: comNota.length
          ? Math.round(comNota.reduce((total, item) => total + item.resultado!.scorePct, 0) / comNota.length)
          : null,
      },
      linhas,
      perguntas,
    };
    return NextResponse.json(body);
  } catch (error) {
    return serverError("Erro ao carregar resultados", error, "Não foi possível carregar os resultados");
  }
}
