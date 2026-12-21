import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => import("../helpers/next-headers"));

import { GET as listar, POST as criar } from "@/app/api/admin/avaliacoes/route";
import { DELETE as excluir, GET as abrir, PATCH as editar } from "@/app/api/admin/avaliacoes/[id]/route";
import { GET as verAtribuicoes, PUT as atribuir } from "@/app/api/admin/avaliacoes/[id]/atribuicoes/route";
import { GET as previa, POST as testar } from "@/app/api/admin/avaliacoes/[id]/previa/route";
import { GET as verResultados } from "@/app/api/admin/avaliacoes/[id]/resultados/route";
import { GET as verRespostas } from "@/app/api/admin/avaliacoes/[id]/resultados/[userId]/route";
import { PUT as pedirRefazer } from "@/app/api/admin/avaliacoes/[id]/resultados/[userId]/refazer/route";
import { GET as verCorrecoes } from "@/app/api/admin/avaliacoes/correcoes/route";
import { PATCH as corrigir } from "@/app/api/admin/avaliacoes/correcoes/[tentativaId]/route";
import { GET as minhas } from "@/app/api/painel/avaliacoes/route";
import { GET as abrirMinha, POST as enviar } from "@/app/api/painel/avaliacoes/[id]/route";
import type { AdminGradingRow, AttemptResult, ExamResponse } from "@/lib/academy/types";
import type {
  AvaliacaoAdmin,
  AvaliacaoAtribuicoes,
  AvaliacaoResultados,
  AvaliacoesAdmin,
  MinhasAvaliacoes,
  RespostasDoMembro,
} from "@/lib/avaliacoes/types";
import { AcademyUser } from "@/models/academy-user";
import { HjAvaliacao } from "@/models/hj-avaliacao";
import { HjAvaliacaoAtribuicao } from "@/models/hj-avaliacao-atribuicao";
import { HjAvaliacaoTentativa } from "@/models/hj-avaliacao-tentativa";

import { jsonRequest, params, readJson } from "../helpers/api";
import { clearDb, startDb, stopDb } from "../helpers/db";
import { createAdmin, createEducator, createEquipe, createMember, createProjeto, signInAsPanel } from "../helpers/hj";
import { resetNextHeaders } from "../helpers/next-headers";

type ErrorBody = { error: string; code?: string };

const base = "/api/admin/avaliacoes";
const criarAvaliacao = (titulo: unknown) => criar(jsonRequest(base, { body: { titulo } }));
const patch = (id: string, body: unknown) => editar(jsonRequest(`${base}/${id}`, { method: "PATCH", body }), params({ id }));
const atribuirA = (id: string, userIds: unknown) =>
  atribuir(jsonRequest(`${base}/${id}/atribuicoes`, { method: "PUT", body: { userIds } }), params({ id }));
const atribuidos = async (id: string) =>
  (await readJson<AvaliacaoAtribuicoes>(await verAtribuicoes(jsonRequest(`${base}/${id}/atribuicoes`), params({ id })))).membros;
const responder = (id: string, answers: unknown) =>
  enviar(jsonRequest(`/api/painel/avaliacoes/${id}`, { body: { answers } }), params({ id }));
const liberar = (id: string, userId: string, liberada: unknown = true) =>
  pedirRefazer(jsonRequest(`${base}/${id}/resultados/${userId}/refazer`, { method: "PUT", body: { liberada } }), params({ id, userId }));
const resultadosDe = async (id: string) =>
  (await readJson<AvaliacaoResultados>(await verResultados(jsonRequest(`${base}/${id}/resultados`), params({ id })))).linhas;
const abrirComoMembro = (id: string) => abrirMinha(jsonRequest(`/api/painel/avaliacoes/${id}`), params({ id }));

const pergunta = (texto: string, certa: number) => ({
  qtype: "single",
  text: { pt: texto },
  options: ["A", "B", "C"].map((letra, index) => ({ text: { pt: `${texto} ${letra}` }, correct: index === certa })),
});

// An evaluation with two graded questions and one written one, published.
async function avaliacaoPublicada(admin: Awaited<ReturnType<typeof createAdmin>>, extra: Record<string, unknown> = {}) {
  await signInAsPanel(admin);
  const { id } = await readJson<{ id: string }>(await criarAvaliacao("Princípio da Criação"));
  const saved = await readJson<AvaliacaoAdmin>(
    await patch(id, {
      questions: [pergunta("Primeira", 0), pergunta("Segunda", 1), { qtype: "text", text: { pt: "Explique com as suas palavras" } }],
      publicada: true,
      ...extra,
    }),
  );
  const [q1, q2, q3] = saved.avaliacao.questions!.map((question) => question.id);
  return {
    id,
    certas: { [q1]: [0], [q2]: [1], [q3]: "A criação reflete o Criador." },
    erradas: { [q1]: [2], [q2]: [2], [q3]: "Não sei." },
    q3,
  };
}

// Two educators, each with a team in the active project.
async function duasEquipes() {
  const admin = await createAdmin();
  const [edu1, edu2] = [await createEducator("Educadora Um"), await createEducator("Educador Dois")];
  const [ana, bia, caio] = [await createMember("Ana"), await createMember("Bia"), await createMember("Caio")];
  const projeto = await createProjeto();
  await createEquipe(projeto._id, { nome: "Equipe 01", educadorId: edu1._id, membroIds: [ana._id, bia._id] });
  await createEquipe(projeto._id, { nome: "Equipe 02", educadorId: edu2._id, membroIds: [caio._id] });
  return { admin, edu1, edu2, ana, bia, caio };
}

describe("Avaliações", () => {
  beforeAll(startDb);
  afterAll(stopDb);
  beforeEach(async () => {
    await clearDb();
    resetNextHeaders();
  });

  it("only an administrator writes an evaluation; an educator never sees a draft or its answer key", async () => {
    const { admin, edu1, ana } = await duasEquipes();

    await signInAsPanel(edu1);
    expect((await criarAvaliacao("Minha prova")).status).toBe(404);
    await signInAsPanel(ana);
    expect((await criarAvaliacao("Minha prova")).status).toBe(404);
    expect((await listar()).status).toBe(404);

    await signInAsPanel(admin);
    expect((await readJson<ErrorBody>(await criarAvaliacao("  "))).code).toBe("TITLE_REQUIRED");
    const { id } = await readJson<{ id: string }>(await criarAvaliacao("Princípio da Criação"));

    // nothing to answer yet: it cannot be published, nor assigned as a draft
    expect((await readJson<ErrorBody>(await patch(id, { publicada: true }))).code).toBe("NO_QUESTIONS");
    expect((await readJson<ErrorBody>(await atribuirA(id, [ana._id.toString()]))).code).toBe("NOT_PUBLISHED");

    await signInAsPanel(edu1);
    expect((await readJson<AvaliacoesAdmin>(await listar())).avaliacoes).toHaveLength(0);
    expect((await abrir(jsonRequest(`${base}/${id}`), params({ id }))).status).toBe(404);

    await signInAsPanel(admin);
    const saved = await readJson<AvaliacaoAdmin>(
      await patch(id, { questions: [pergunta("Primeira", 0)], publicada: true, permiteRefazer: true, passThreshold: 60, descricao: "Conferência 1" }),
    );
    expect(saved.avaliacao).toMatchObject({ publicada: true, permiteRefazer: true, passThreshold: 60, questionCount: 1, descricao: "Conferência 1" });
    expect(saved.avaliacao.questions![0].options.map((option) => option.correct)).toEqual([true, false, false]);

    await signInAsPanel(edu1);
    const lista = await readJson<AvaliacoesAdmin>(await listar());
    expect(lista.podeCriar).toBe(false);
    expect(lista.avaliacoes.map((item) => item.titulo)).toEqual(["Princípio da Criação"]);
    const vista = await readJson<AvaliacaoAdmin>(await abrir(jsonRequest(`${base}/${id}`), params({ id })));
    expect(vista.podeEditar).toBe(false);
    expect(vista.avaliacao.questions).toBeNull();
    expect((await patch(id, { titulo: "Outro" })).status).toBe(404);
    expect((await excluir(jsonRequest(`${base}/${id}`, { method: "DELETE" }), params({ id }))).status).toBe(404);
  });

  it("an educator assigns to the members of their own teams; an administrator to anyone", async () => {
    const { admin, edu1, edu2, ana, bia, caio } = await duasEquipes();
    const solto = await createMember("Davi");
    const { id } = await avaliacaoPublicada(admin);

    await signInAsPanel(edu1);
    expect((await atribuidos(id)).map((membro) => [membro.fullName, membro.equipe])).toEqual([
      ["Ana", "Equipe 01"],
      ["Bia", "Equipe 01"],
    ]);
    // Caio is another educator's: the request is accepted and he is left out
    const depois = await readJson<AvaliacaoAtribuicoes>(await atribuirA(id, [ana._id.toString(), caio._id.toString()]));
    expect(depois.todos).toBe(false);
    expect(depois.membros.filter((membro) => membro.atribuida).map((membro) => membro.fullName)).toEqual(["Ana"]);
    expect(await HjAvaliacaoAtribuicao.countDocuments()).toBe(1);

    await signInAsPanel(edu2);
    await atribuirA(id, [caio._id.toString()]);
    // each educator's list leaves the other's members alone
    await signInAsPanel(edu1);
    await atribuirA(id, [bia._id.toString()]);
    expect(
      (await HjAvaliacaoAtribuicao.find({ estado: "ativa" }).lean()).map((linha) => linha.userId.toString()).sort(),
    ).toEqual([bia._id.toString(), caio._id.toString()].sort());

    // a member followed one by one is the educator's too
    await AcademyUser.updateOne({ _id: solto._id }, { $set: { assignedTutorId: edu1._id } });
    expect((await atribuidos(id)).map((membro) => membro.fullName)).toEqual(["Ana", "Bia", "Davi"]);

    await signInAsPanel(admin);
    const todos = await readJson<AvaliacaoAtribuicoes>(
      await atribuirA(id, [ana._id.toString(), caio._id.toString(), solto._id.toString(), edu1._id.toString()]),
    );
    expect(todos.todos).toBe(true);
    expect(todos.membros.filter((membro) => membro.atribuida).map((membro) => membro.fullName)).toEqual(["Ana", "Caio", "Davi"]);
    expect((await atribuirA(id, "ana")).status).toBe(400);
  });

  it("a member sees only what was assigned to them, answers once, and the results reach their educator", async () => {
    const { admin, edu1, edu2, ana, bia, caio } = await duasEquipes();
    const { id, certas, erradas } = await avaliacaoPublicada(admin);
    await atribuirA(id, [ana._id.toString(), bia._id.toString(), caio._id.toString()]);

    await signInAsPanel(await createMember("Sem prova"));
    expect((await readJson<MinhasAvaliacoes>(await minhas())).avaliacoes).toHaveLength(0);
    expect((await abrirComoMembro(id)).status).toBe(404);
    expect((await responder(id, certas)).status).toBe(404);

    await signInAsPanel(ana);
    const lista = (await readJson<MinhasAvaliacoes>(await minhas())).avaliacoes;
    expect(lista).toHaveLength(1);
    expect(lista[0]).toMatchObject({ titulo: "Princípio da Criação", questionCount: 3, resultado: null });

    const aberta = await readJson<ExamResponse>(await abrirComoMembro(id));
    expect(aberta.canRetake).toBe(true);
    expect(aberta.result).toBeNull();
    // the answer key never travels to a member
    expect(JSON.stringify(aberta.exam)).not.toContain("correct");

    expect((await readJson<ErrorBody>(await responder(id, {}))).code).toBe("unanswered_questions");
    const enviado = await responder(id, certas);
    expect(enviado.status).toBe(201);
    const { result } = await readJson<{ result: AttemptResult }>(enviado);
    expect(result).toMatchObject({ scorePct: 100, passed: true, mcCorrect: 2, mcTotal: 2, pendingReviewCount: 1 });

    // one sitting: the second send is refused and nothing is stored
    expect((await readJson<ErrorBody>(await responder(id, erradas))).code).toBe("NO_RETAKES");
    expect(await HjAvaliacaoTentativa.countDocuments()).toBe(1);
    const denovo = await readJson<ExamResponse>(await abrirComoMembro(id));
    expect(denovo.canRetake).toBe(false);
    expect(denovo.result?.scorePct).toBe(100);
    expect((await readJson<MinhasAvaliacoes>(await minhas())).avaliacoes[0].resultado).toMatchObject({ scorePct: 100, passed: true });

    await signInAsPanel(bia);
    await responder(id, erradas);
    await signInAsPanel(caio);
    await responder(id, certas);

    // the educator of Ana and Bia: their two rows, not Caio's
    await signInAsPanel(edu1);
    const resultados = await readJson<AvaliacaoResultados>(await verResultados(jsonRequest(`${base}/${id}/resultados`), params({ id })));
    expect(resultados.resumo).toEqual({ atribuidos: 2, feitas: 2, comNota: 2, aprovados: 1, mediaPct: 50 });
    expect(resultados.linhas.map((linha) => [linha.fullName, linha.resultado?.scorePct])).toEqual([
      ["Ana", 100],
      ["Bia", 0],
    ]);
    expect(resultados.perguntas.map((item) => [item.acertos, item.respostas])).toEqual([
      [1, 2],
      [1, 2],
    ]);
    expect((await readJson<AvaliacoesAdmin>(await listar())).avaliacoes[0]).toMatchObject({ atribuidos: 2, feitas: 2, aprovados: 1, paraCorrigir: 2 });

    const respostas = (userId: string) =>
      verRespostas(jsonRequest(`${base}/${id}/resultados/${userId}`), params({ id, userId }));
    expect((await readJson<RespostasDoMembro>(await respostas(bia._id.toString()))).tentativas.map((item) => [item.conta, item.resultado.scorePct])).toEqual([[true, 0]]);
    expect((await respostas(caio._id.toString())).status).toBe(404);

    await signInAsPanel(edu2);
    expect(
      (await readJson<AvaliacaoResultados>(await verResultados(jsonRequest(`${base}/${id}/resultados`), params({ id })))).linhas.map(
        (linha) => linha.fullName,
      ),
    ).toEqual(["Caio"]);

    await signInAsPanel(admin);
    expect(
      (await readJson<AvaliacaoResultados>(await verResultados(jsonRequest(`${base}/${id}/resultados`), params({ id })))).resumo,
    ).toMatchObject({ atribuidos: 3, feitas: 3, aprovados: 2 });

    // with answers on record the evaluation can be hidden, not erased
    expect((await readJson<ErrorBody>(await excluir(jsonRequest(`${base}/${id}`, { method: "DELETE" }), params({ id })))).code).toBe("HAS_ATTEMPTS");
    await patch(id, { publicada: false });
    await signInAsPanel(ana);
    expect((await readJson<MinhasAvaliacoes>(await minhas())).avaliacoes).toHaveLength(0);
    expect((await abrirComoMembro(id)).status).toBe(404);
  });

  it("lets a member try again when the evaluation allows it, and keeps the best attempt", async () => {
    const { admin, ana } = await duasEquipes();
    const { id, certas, erradas } = await avaliacaoPublicada(admin, { permiteRefazer: true });
    await atribuirA(id, [ana._id.toString()]);

    await signInAsPanel(ana);
    await responder(id, certas);
    expect((await responder(id, erradas)).status).toBe(201);
    const aberta = await readJson<ExamResponse>(await abrirComoMembro(id));
    expect(aberta.canRetake).toBe(true);
    expect(aberta.result?.scorePct).toBe(100);

    // unassigned, the evaluation leaves the member's list; assigned again, the result is back
    await signInAsPanel(admin);
    await atribuirA(id, []);
    await signInAsPanel(ana);
    expect((await abrirComoMembro(id)).status).toBe(404);
    await signInAsPanel(admin);
    await atribuirA(id, [ana._id.toString()]);
    await signInAsPanel(ana);
    expect((await readJson<ExamResponse>(await abrirComoMembro(id))).result?.scorePct).toBe(100);
    expect(await HjAvaliacaoAtribuicao.countDocuments()).toBe(1);
  });

  it("an educator opens a single-sitting evaluation again for one member of their team, for one more sitting", async () => {
    const { admin, edu1, edu2, ana, bia } = await duasEquipes();
    const { id, certas, erradas } = await avaliacaoPublicada(admin);
    await atribuirA(id, [ana._id.toString(), bia._id.toString()]);
    const anaId = ana._id.toString();

    await signInAsPanel(ana);
    await responder(id, erradas);
    expect((await readJson<ErrorBody>(await responder(id, certas))).code).toBe("NO_RETAKES");
    expect((await liberar(id, anaId)).status).toBe(404);

    // not the educator of another team, and not before the first sitting
    await signInAsPanel(edu2);
    expect((await liberar(id, anaId)).status).toBe(404);
    await signInAsPanel(edu1);
    expect((await readJson<ErrorBody>(await liberar(id, bia._id.toString()))).code).toBe("NOT_TAKEN");
    expect((await liberar(id, anaId, "sim")).status).toBe(400);

    expect(await readJson(await liberar(id, anaId))).toEqual({ refazerLiberado: true });
    expect((await resultadosDe(id)).find((linha) => linha.userId === anaId)).toMatchObject({ refazerLiberado: true, tentativas: 1 });

    // taken back before the member used it
    await liberar(id, anaId, false);
    await signInAsPanel(ana);
    expect((await readJson<ExamResponse>(await abrirComoMembro(id))).canRetake).toBe(false);
    expect((await responder(id, certas)).status).toBe(409);

    await signInAsPanel(edu1);
    await liberar(id, anaId);
    await signInAsPanel(ana);
    expect((await readJson<MinhasAvaliacoes>(await minhas())).avaliacoes[0]).toMatchObject({ refazer: true });
    expect((await readJson<ExamResponse>(await abrirComoMembro(id))).canRetake).toBe(true);
    const enviado = await responder(id, certas);
    expect(enviado.status).toBe(201);
    expect((await readJson<{ canRetake: boolean }>(enviado)).canRetake).toBe(false);

    // the permission is spent: one more sitting, not an open door
    expect((await readJson<ErrorBody>(await responder(id, certas))).code).toBe("NO_RETAKES");
    expect((await readJson<MinhasAvaliacoes>(await minhas())).avaliacoes[0]).toMatchObject({ refazer: false, resultado: { scorePct: 100 } });
    await signInAsPanel(edu1);
    expect((await resultadosDe(id)).find((linha) => linha.userId === anaId)).toMatchObject({
      refazerLiberado: false,
      tentativas: 2,
      resultado: { scorePct: 100, passed: true },
    });
  });

  it("written answers wait for the member's own educator", async () => {
    const { admin, edu1, edu2, ana } = await duasEquipes();
    const { id, certas, q3 } = await avaliacaoPublicada(admin);
    await atribuirA(id, [ana._id.toString()]);
    await signInAsPanel(ana);
    await responder(id, certas);

    await signInAsPanel(edu2);
    expect((await readJson<{ rows: AdminGradingRow[] }>(await verCorrecoes(jsonRequest(`${base}/correcoes`)))).rows).toHaveLength(0);

    await signInAsPanel(edu1);
    const { rows } = await readJson<{ rows: AdminGradingRow[] }>(await verCorrecoes(jsonRequest(`${base}/correcoes`)));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ studentName: "Ana", examLabel: "Princípio da Criação" });
    expect(rows[0].reviews[0]).toMatchObject({ questionId: q3, answer: "A criação reflete o Criador.", reviewed: false });

    const revisar = (body: unknown) =>
      corrigir(jsonRequest(`${base}/correcoes/${rows[0].attemptId}`, { method: "PATCH", body }), params({ tentativaId: rows[0].attemptId }));
    await signInAsPanel(edu2);
    expect((await revisar({ questionId: q3, reviewed: true })).status).toBe(404);
    await signInAsPanel(edu1);
    expect((await revisar({ questionId: q3, reviewed: true, feedback: "Muito bem." })).status).toBe(200);
    expect((await readJson<{ rows: AdminGradingRow[] }>(await verCorrecoes(jsonRequest(`${base}/correcoes`)))).rows).toHaveLength(0);

    await signInAsPanel(ana);
    const review = (await readJson<ExamResponse>(await abrirComoMembro(id))).result!.reviews[0];
    expect(review).toMatchObject({ reviewed: true, feedback: "Muito bem.", gradedBy: "Educadora Um" });
  });

  it("two sends that arrive together store one sitting, on the first sitting and on a granted one", async () => {
    const { admin, edu1, ana } = await duasEquipes();
    const { id, certas, erradas } = await avaliacaoPublicada(admin);
    await atribuirA(id, [ana._id.toString()]);

    await signInAsPanel(ana);
    const juntos = await Promise.all([responder(id, erradas), responder(id, erradas)]);
    expect(juntos.map((response) => response.status).sort()).toEqual([201, 409]);
    expect(await HjAvaliacaoTentativa.countDocuments()).toBe(1);

    await signInAsPanel(edu1);
    await liberar(id, ana._id.toString());
    await signInAsPanel(ana);
    const denovo = await Promise.all([responder(id, certas), responder(id, certas)]);
    expect(denovo.map((response) => response.status).sort()).toEqual([201, 409]);
    expect(await HjAvaliacaoTentativa.countDocuments()).toBe(2);
    expect((await responder(id, certas)).status).toBe(409);
  });

  it("a member reads which answers were right and never the right option of one they missed", async () => {
    const { admin, edu1, ana } = await duasEquipes();
    const { id, certas, erradas } = await avaliacaoPublicada(admin);
    await atribuirA(id, [ana._id.toString()]);
    const [q1, q2] = Object.keys(certas);

    await signInAsPanel(ana);
    const enviado = await readJson<{ result: AttemptResult }>(await responder(id, { ...erradas, [q1]: certas[q1 as keyof typeof certas] }));
    expect(enviado.result.detail).toMatchObject({ [q1]: true, [q2]: false });
    expect(enviado.result.correct).toEqual({ [q1]: [0] });
    const aberta = await readJson<ExamResponse>(await abrirComoMembro(id));
    expect(aberta.result!.correct).toEqual({ [q1]: [0] });

    // the educator, who corrects, reads the whole key
    await signInAsPanel(edu1);
    const userId = ana._id.toString();
    const respostas = await readJson<RespostasDoMembro>(await verRespostas(jsonRequest(`${base}/${id}/resultados/${userId}`), params({ id, userId })));
    expect(respostas.tentativas[0].resultado.correct).toMatchObject({ [q1]: [0], [q2]: [1] });
  });

  it("corrections follow the sitting that counts, in evaluations still published and assigned", async () => {
    const { admin, edu1, ana } = await duasEquipes();
    const { id, certas, erradas, q3 } = await avaliacaoPublicada(admin);
    const userId = ana._id.toString();
    await atribuirA(id, [userId]);
    await signInAsPanel(ana);
    await responder(id, certas);

    // a second, worse sitting: the first still counts and is the one corrected
    await signInAsPanel(edu1);
    await liberar(id, userId);
    await signInAsPanel(ana);
    await responder(id, erradas);
    await signInAsPanel(edu1);
    const correcoes = async () => (await readJson<{ rows: AdminGradingRow[] }>(await verCorrecoes(jsonRequest(`${base}/correcoes`)))).rows;
    const rows = await correcoes();
    expect(rows).toHaveLength(1);
    expect(rows[0].reviews[0].answer).toBe("A criação reflete o Criador.");
    expect((await readJson<AvaliacoesAdmin>(await listar())).avaliacoes[0].paraCorrigir).toBe(1);

    // both sittings can be read, newest first, with the one that counts marked
    const respostas = await readJson<RespostasDoMembro>(await verRespostas(jsonRequest(`${base}/${id}/resultados/${userId}`), params({ id, userId })));
    expect(respostas.tentativas.map((item) => [item.conta, item.resultado.scorePct])).toEqual([
      [false, 0],
      [true, 100],
    ]);
    // an educator's count of sittings is their own members'
    expect((await readJson<AvaliacaoAdmin>(await abrir(jsonRequest(`${base}/${id}`), params({ id })))).avaliacao.tentativas).toBe(2);

    const revisar = () =>
      corrigir(
        jsonRequest(`${base}/correcoes/${rows[0].attemptId}`, { method: "PATCH", body: { questionId: q3, reviewed: true } }),
        params({ tentativaId: rows[0].attemptId }),
      );

    // unassigned or unpublished, the answers leave the educator's list and cannot be corrected
    await atribuirA(id, []);
    expect(await correcoes()).toHaveLength(0);
    expect((await revisar()).status).toBe(404);
    await atribuirA(id, [userId]);
    expect(await correcoes()).toHaveLength(1);
    await signInAsPanel(admin);
    await patch(id, { publicada: false });
    expect(await correcoes()).toHaveLength(0);
    expect((await revisar()).status).toBe(404);
    await patch(id, { publicada: true });
    expect((await revisar()).status).toBe(200);
  });

  it("a reflection is read like a written answer, and a review can be changed or undone", async () => {
    const { admin, edu1, ana } = await duasEquipes();
    await signInAsPanel(admin);
    const { id } = await readJson<{ id: string }>(await criarAvaliacao("Reflexão"));
    const saved = await readJson<AvaliacaoAdmin>(
      await patch(id, { questions: [pergunta("Primeira", 0), { qtype: "reflection", text: { pt: "O que ficou para você?" } }], publicada: true }),
    );
    const [q1, q2] = saved.avaliacao.questions!.map((question) => question.id);
    const [anaId, biaId] = (await atribuidos(id)).slice(0, 2).map((membro) => membro.id);
    await atribuirA(id, [anaId, biaId]);

    // Ana writes the reflection, Bia leaves it blank: only Ana's waits to be read
    await signInAsPanel(ana);
    expect((await responder(id, { [q1]: [0], [q2]: "Fiquei com a alegria." })).status).toBe(201);
    await signInAsPanel(edu1);
    const correcoes = async (todas = false) =>
      (await readJson<{ rows: AdminGradingRow[] }>(await verCorrecoes(jsonRequest(`${base}/correcoes${todas ? "?todas=1" : ""}`)))).rows;
    const rows = await correcoes();
    expect(rows).toHaveLength(1);
    expect(rows[0].reviews).toMatchObject([{ questionId: q2, reflection: true, reviewed: false }]);
    expect((await readJson<AvaliacoesAdmin>(await listar())).avaliacoes[0].paraCorrigir).toBe(1);
    expect((await resultadosDe(id)).find((linha) => linha.userId === anaId)!.resultado!.pendingReviewCount).toBe(1);

    // marked as read with no comment at all
    const revisar = (body: Record<string, unknown>) =>
      corrigir(jsonRequest(`${base}/correcoes/${rows[0].attemptId}`, { method: "PATCH", body: { questionId: q2, ...body } }), params({ tentativaId: rows[0].attemptId }));
    expect((await revisar({ reviewed: true })).status).toBe(200);
    expect(await correcoes()).toHaveLength(0);
    expect((await readJson<AvaliacoesAdmin>(await listar())).avaliacoes[0].paraCorrigir).toBe(0);

    // it is still there to be changed, or put back to be read again
    expect((await correcoes(true))[0].reviews[0]).toMatchObject({ reviewed: true, feedback: "" });
    expect((await revisar({ reviewed: true, feedback: "Bonito." })).status).toBe(200);
    expect((await correcoes(true))[0].reviews[0]).toMatchObject({ reviewed: true, feedback: "Bonito." });
    expect((await revisar({ reviewed: false })).status).toBe(200);
    expect(await correcoes()).toHaveLength(1);
  });

  it("a result says which sitting it is and which one counts", async () => {
    const { admin, ana } = await duasEquipes();
    const { id, certas, erradas } = await avaliacaoPublicada(admin, { permiteRefazer: true });
    await atribuirA(id, [ana._id.toString()]);
    await signInAsPanel(ana);
    type Com = { sitting?: { number: number; total: number; counting: number; countingPct: number } };

    expect((await readJson<Com>(await responder(id, certas))).sitting).toEqual({ number: 1, total: 1, counting: 1, countingPct: 100 });
    // a worse second sitting is shown once, and says the first still counts
    expect((await readJson<Com>(await responder(id, erradas))).sitting).toMatchObject({ number: 2, total: 2, counting: 1, countingPct: 100 });
    // opened again, the member reads the one that counts
    expect((await readJson<Com>(await abrirComoMembro(id))).sitting).toMatchObject({ number: 1, total: 2, counting: 1 });
  });

  it("what is sent must fit the questions, and written answers alone give no score", async () => {
    const { admin, ana } = await duasEquipes();
    const { id, certas } = await avaliacaoPublicada(admin);
    const [q1, q2] = Object.keys(certas);
    await atribuirA(id, [ana._id.toString()]);

    expect((await readJson<ErrorBody>(await patch(id, { passThreshold: "" }))).code).toBe("INVALID_THRESHOLD");
    expect((await readJson<ErrorBody>(await patch(id, { passThreshold: 33.7 }))).code).toBe("INVALID_THRESHOLD");
    expect((await patch(id, { passThreshold: 60 })).status).toBe(200);

    await signInAsPanel(ana);
    for (const errada of [{ [q1]: [99] }, { [q1]: [0, 1] }, { [q1]: [0, 0] }, { [q1]: "texto" }]) {
      expect((await readJson<ErrorBody>(await responder(id, { ...certas, ...errada }))).code).toBe("INVALID_ANSWERS");
    }
    expect(await HjAvaliacaoTentativa.countDocuments()).toBe(0);
    // an answer to a question that is not there is dropped, not an error
    expect((await responder(id, { ...certas, "64b000000000000000000000": [0] })).status).toBe(201);
    expect(q2).toBeTruthy();

    await signInAsPanel(admin);
    const { id: escrita } = await readJson<{ id: string }>(await criarAvaliacao("Só escrita"));
    const saved = await readJson<AvaliacaoAdmin>(await patch(escrita, { questions: [{ qtype: "text", text: { pt: "Escreva" } }], publicada: true }));
    await atribuirA(escrita, [ana._id.toString()]);
    await signInAsPanel(ana);
    await responder(escrita, { [saved.avaliacao.questions![0].id]: "Minha resposta." });
    const lista = await readJson<{ avaliacoes: { id: string; resultado: { semNota: boolean } | null }[] }>(await minhas());
    expect(lista.avaliacoes.find((item) => item.id === escrita)!.resultado!.semNota).toBe(true);
    await signInAsPanel(admin);
    const resumo = (await readJson<AvaliacaoResultados>(await verResultados(jsonRequest(`${base}/${escrita}/resultados`), params({ id: escrita })))).resumo;
    expect(resumo).toEqual({ atribuidos: 1, feitas: 1, comNota: 0, aprovados: 0, mediaPct: null });
    const linhas = (await readJson<AvaliacoesAdmin>(await listar())).avaliacoes;
    expect(linhas.find((linha) => linha.id === escrita)!.temNota).toBe(false);
    expect(linhas.find((linha) => linha.id === id)!.temNota).toBe(true);

    // the group's right answers are read with the key as it stands today
    const antes = (await readJson<AvaliacaoResultados>(await verResultados(jsonRequest(`${base}/${id}/resultados`), params({ id })))).perguntas;
    expect(antes[0]).toMatchObject({ acertos: 1, respostas: 1 });
    const atual = (await readJson<AvaliacaoAdmin>(await abrir(jsonRequest(`${base}/${id}`), params({ id })))).avaliacao.questions!;
    atual[0].options = atual[0].options!.map((option, index) => ({ ...option, correct: index === 2 }));
    expect((await patch(id, { questions: atual })).status).toBe(200);
    const depois = (await readJson<AvaliacaoResultados>(await verResultados(jsonRequest(`${base}/${id}/resultados`), params({ id })))).perguntas;
    expect(depois[0]).toMatchObject({ acertos: 0, respostas: 1 });
    expect(depois[1]).toMatchObject({ acertos: 1, respostas: 1 });
  });

  it("a test run by an educator is graded and never stored; an unanswered evaluation can be deleted", async () => {
    const { admin, edu1, ana } = await duasEquipes();
    const { id, certas } = await avaliacaoPublicada(admin);
    await atribuirA(id, [ana._id.toString()]);

    await signInAsPanel(edu1);
    const aberta = await readJson<ExamResponse>(await previa(jsonRequest(`${base}/${id}/previa`), params({ id })));
    expect(aberta.exam.questionCount).toBe(3);
    const teste = await readJson<{ result: AttemptResult; stored: boolean }>(
      await testar(jsonRequest(`${base}/${id}/previa`, { body: { answers: certas } }), params({ id })),
    );
    expect(teste.stored).toBe(false);
    expect(teste.result.passed).toBe(true);
    expect(await HjAvaliacaoTentativa.countDocuments()).toBe(0);

    await signInAsPanel(admin);
    expect((await excluir(jsonRequest(`${base}/${id}`, { method: "DELETE" }), params({ id }))).status).toBe(200);
    expect(await HjAvaliacao.countDocuments()).toBe(0);
    expect(await HjAvaliacaoAtribuicao.countDocuments()).toBe(0);
  });
});
