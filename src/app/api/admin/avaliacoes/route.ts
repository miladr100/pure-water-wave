import { NextResponse } from "next/server";

import { jsonError, serverError } from "@/lib/academy/http";
import { alcanceDe, andamentoDe, melhorTentativa, pendentes, type AvaliacaoDoc, temNota } from "@/lib/avaliacoes/server";
import type { AvaliacaoLinha, AvaliacoesAdmin } from "@/lib/avaliacoes/types";
import { HjAvaliacao } from "@/models/hj-avaliacao";

import { adminContext, educatorContext, textField } from "../../painel/_lib/context";

export async function GET() {
  try {
    const result = await educatorContext();
    if (!result.ok) {
      return result.response;
    }
    const { context } = result;
    const admin = context.papeis.administrador;

    const docs = (await HjAvaliacao.find(admin ? {} : { publicada: true }).sort({ createdAt: -1 }).lean()) as AvaliacaoDoc[];
    const alcance = await alcanceDe(context);
    const andamento = await andamentoDe(docs.map((doc) => doc._id), alcance);

    const avaliacoes: AvaliacaoLinha[] = docs.map((doc) => {
      const linha = andamento.get(doc._id.toString())!;
      const melhores = linha.atribuidos
        .map((userId) => melhorTentativa(linha.tentativas.get(userId) ?? []))
        .filter((tentativa) => tentativa !== null);
      const comNota = melhores.filter((tentativa) => tentativa.mcTotal > 0);
      // written answers of the sitting that counts: the one the member reads
      const paraCorrigir = melhores.reduce((total, tentativa) => total + pendentes(tentativa), 0);

      return {
        id: doc._id.toString(),
        titulo: doc.titulo,
        publicada: Boolean(doc.publicada),
        questionCount: doc.questions.length,
        temNota: temNota(doc),
        passThreshold: doc.passThreshold,
        permiteRefazer: Boolean(doc.permiteRefazer),
        atribuidos: linha.atribuidos.length,
        feitas: melhores.length,
        comNota: comNota.length,
        aprovados: comNota.filter((tentativa) => tentativa.passed).length,
        mediaPct: comNota.length
          ? Math.round(comNota.reduce((total, tentativa) => total + tentativa.scorePct, 0) / comNota.length)
          : null,
        paraCorrigir,
      };
    });

    const body: AvaliacoesAdmin = { podeCriar: admin, avaliacoes };
    return NextResponse.json(body);
  } catch (error) {
    return serverError("Erro ao listar avaliações", error, "Não foi possível carregar as avaliações");
  }
}

export async function POST(request: Request) {
  try {
    const result = await adminContext();
    if (!result.ok) {
      return result.response;
    }
    const body = (await request.json().catch(() => ({}))) as { titulo?: unknown };
    const titulo = textField(body.titulo, 160);
    if (!titulo) {
      return jsonError("Informe o título da avaliação", 400, { code: "TITLE_REQUIRED" });
    }

    const avaliacao = await HjAvaliacao.create({ titulo, criadoPor: result.context.user._id });
    return NextResponse.json({ id: avaliacao._id.toString() }, { status: 201 });
  } catch (error) {
    return serverError("Erro ao criar avaliação", error, "Não foi possível criar a avaliação");
  }
}
