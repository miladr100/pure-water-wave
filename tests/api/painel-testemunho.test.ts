import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => import("../helpers/next-headers"));

import { GET as getConvidados, POST as postConvidado } from "@/app/api/painel/convidados/route";
import { DELETE as deleteConvidado, GET as getConvidado, PATCH as patchConvidado } from "@/app/api/painel/convidados/[id]/route";
import { GET as getEu, type PainelEu } from "@/app/api/painel/eu/route";
import { POST as postAcontecimento } from "@/app/api/painel/convidados/[id]/acontecimentos/route";
import { addDays } from "@/lib/hj/dates";
import type { Acontecimento, ConvidadoDetalhe, ConvidadoRow } from "@/lib/hj/types";

import { jsonRequest, params, readJson } from "../helpers/api";
import { clearDb, startDb, stopDb } from "../helpers/db";
import { createAdmin, createConvidado, createEquipe, createMember, createProjeto, createTeamSetup, hoje, signInAsPanel } from "../helpers/hj";
import { HjAcontecimento, HjConvidado } from "@/models/hj-convidado";
import { resetNextHeaders } from "../helpers/next-headers";

type ErrorBody = { error: string; code?: string };

const list = (escopo?: string) => getConvidados(jsonRequest(`/api/painel/convidados${escopo ? `?escopo=${escopo}` : ""}`));
const create = (body: unknown) => postConvidado(jsonRequest("/api/painel/convidados", { body }));
const detail = (id: string) => getConvidado(jsonRequest(`/api/painel/convidados/${id}`), params({ id }));
const patch = (id: string, body: unknown) =>
  patchConvidado(jsonRequest(`/api/painel/convidados/${id}`, { method: "PATCH", body }), params({ id }));
const remove = (id: string) => deleteConvidado(jsonRequest(`/api/painel/convidados/${id}`, { method: "DELETE" }), params({ id }));
const event = (id: string, body: unknown) =>
  postAcontecimento(jsonRequest(`/api/painel/convidados/${id}/acontecimentos`, { body }), params({ id }));

describe("guests", () => {
  beforeAll(startDb);
  afterAll(stopDb);
  beforeEach(async () => {
    await clearDb();
    resetNextHeaders();
  });

  it("a member creates a guest and gets the first contact on the timeline", async () => {
    const { membro } = await createTeamSetup();
    await signInAsPanel(membro);

    const response = await create({ nome: "  João Martins ", telefone: "11 99999-0000", cidade: "São Paulo" });
    expect(response.status).toBe(201);
    const { convidado } = await readJson<{ convidado: ConvidadoRow }>(response);
    expect(convidado).toMatchObject({ nome: "João Martins", etapa: "pre_gateway", ultimoContato: hoje, equipe: { nome: "Equipe 01 – HJA" } });

    const full = await readJson<{ convidado: ConvidadoDetalhe }>(await detail(convidado.id));
    expect(full.convidado.acontecimentos.map((a) => a.tipo)).toEqual(["contato"]);
    expect(full.convidado.sugestoes[0]).toBe("Combinar a data do Gateway");
  });

  it("refuses a nameless guest", async () => {
    const { membro } = await createTeamSetup();
    await signInAsPanel(membro);
    expect((await readJson<ErrorBody>(await create({ nome: "J" }))).code).toBe("NAME_REQUIRED");
  });

  it("scope: a member sees only their own, the captain the team's, educators every team's, the admin everyone's", async () => {
    const { membro, capita, colega, educador, projeto } = await createTeamSetup();
    const stranger = await createMember("Sem equipe");
    const other = await createMember("De outra equipe");
    await createEquipe(projeto._id, { nome: "Equipe 02", programa: "HJR", membroIds: [other._id] });
    await createConvidado(membro._id, { nome: "Do membro" });
    await createConvidado(colega._id, { nome: "Do colega" });
    await createConvidado(other._id, { nome: "Da outra equipe" });
    await createConvidado(stranger._id, { nome: "De fora" });

    await signInAsPanel(membro);
    expect((await readJson<{ convidados: ConvidadoRow[] }>(await list())).convidados.map((c) => c.nome)).toEqual(["Do membro"]);

    resetNextHeaders();
    await signInAsPanel(capita);
    expect((await readJson<{ convidados: ConvidadoRow[] }>(await list("todos"))).convidados.map((c) => c.nome).sort()).toEqual(["Do colega", "Do membro"]);
    expect((await readJson<{ convidados: ConvidadoRow[] }>(await list("meus"))).convidados).toEqual([]);

    // The educator follows every team of the project (not the one of
    // someone without a team), whichever team they personally educate.
    resetNextHeaders();
    await signInAsPanel(educador);
    expect((await readJson<{ convidados: ConvidadoRow[] }>(await list())).convidados.map((c) => c.nome).sort()).toEqual(["Da outra equipe", "Do colega", "Do membro"]);

    resetNextHeaders();
    const admin = await createAdmin();
    await signInAsPanel(admin);
    expect((await readJson<{ convidados: ConvidadoRow[] }>(await list())).convidados).toHaveLength(4);
  });

  it("a plain member cannot file a guest under a teammate; the captain can", async () => {
    const { membro, capita, colega } = await createTeamSetup();
    await signInAsPanel(membro);
    expect((await readJson<ErrorBody>(await create({ nome: "Intruso", responsavelId: colega._id.toString() }))).code).toBe("OUTSIDE_SCOPE");

    resetNextHeaders();
    await signInAsPanel(capita);
    const ok = await create({ nome: "Convidado do colega", responsavelId: colega._id.toString() });
    expect(ok.status).toBe(201);
  });

  it("a member cannot open or edit another member's guest", async () => {
    const { membro, colega } = await createTeamSetup();
    const guest = await createConvidado(colega._id);
    await signInAsPanel(membro);
    expect((await detail(guest._id.toString())).status).toBe(404);
    expect((await patch(guest._id.toString(), { nome: "Hackeado" })).status).toBe(404);
    expect((await event(guest._id.toString(), { tipo: "contato" })).status).toBe(404);
  });

  it("a conference moves the guest into Sistema 1 and counts up to 16", async () => {
    const { membro } = await createTeamSetup();
    const guest = await createConvidado(membro._id, { etapa: "gateway", ultimoContato: addDays(hoje, -3) });
    await signInAsPanel(membro);
    const id = guest._id.toString();

    const first = await event(id, { tipo: "conferencia" });
    expect(first.status).toBe(201);
    expect((await readJson<{ acontecimento: Acontecimento }>(first)).acontecimento.texto).toBe("Conferência 1 de 16");

    let full = (await readJson<{ convidado: ConvidadoDetalhe }>(await detail(id))).convidado;
    expect(full).toMatchObject({ etapa: "sistema1", conferencias: 1, ultimoContato: hoje });
    expect(full.datas.inicioSistema1).toBe(hoje);

    for (let n = 2; n <= 17; n += 1) {
      await event(id, { tipo: "conferencia" });
    }
    full = (await readJson<{ convidado: ConvidadoDetalhe }>(await detail(id))).convidado;
    expect(full.conferencias).toBe(16);
    expect(full.datas.fimSistema1).toBe(hoje);
    expect(full.sugestoes).toEqual(["Concluir o Sistema 1 e combinar o Sistema 2"]);
  });

  it("the Gateway and the form set their dates; a note needs text; no future dates", async () => {
    const { membro } = await createTeamSetup();
    const guest = await createConvidado(membro._id);
    await signInAsPanel(membro);
    const id = guest._id.toString();

    await event(id, { tipo: "gateway", data: addDays(hoje, -2) });
    await event(id, { tipo: "ficha", data: addDays(hoje, -1) });
    const full = (await readJson<{ convidado: ConvidadoDetalhe }>(await detail(id))).convidado;
    expect(full.etapa).toBe("gateway");
    expect(full.datas.gateway).toBe(addDays(hoje, -2));
    expect(full.datas.fichaAssinada).toBe(addDays(hoje, -1));
    expect(full.alerta).toBeNull();

    expect((await readJson<ErrorBody>(await event(id, { tipo: "nota", texto: " " }))).code).toBe("TEXT_REQUIRED");
    expect((await readJson<ErrorBody>(await event(id, { tipo: "contato", data: addDays(hoje, 1) }))).code).toBe("INVALID_DATE");
    expect((await readJson<ErrorBody>(await event(id, { tipo: "festa" }))).code).toBe("INVALID_TYPE");
  });

  it("moving the stage by PATCH writes the milestone and a timeline entry", async () => {
    const { membro } = await createTeamSetup();
    const guest = await createConvidado(membro._id, { etapa: "sistema1", conferencias: 16 });
    await signInAsPanel(membro);
    const id = guest._id.toString();

    const response = await patch(id, { etapa: "sistema2", proximoObjetivo: "Primeiro encontro do Sistema 2" });
    expect(response.status).toBe(200);
    const { convidado } = await readJson<{ convidado: ConvidadoDetalhe }>(response);
    expect(convidado.etapa).toBe("sistema2");
    expect(convidado.datas.inicioSistema2).toBe(hoje);
    expect(convidado.acontecimentos[0]).toMatchObject({ tipo: "etapa", texto: "Passou para Sistema 2" });
    expect(convidado.proximoObjetivo).toBe("Primeiro encontro do Sistema 2");

    expect((await readJson<ErrorBody>(await patch(id, { etapa: "ceu" }))).code).toBe("INVALID_STAGE");
    expect((await readJson<ErrorBody>(await patch(id, { datas: { gateway: "ontem" } }))).code).toBe("INVALID_DATE");
    expect((await readJson<ErrorBody>(await patch(id, {}))).code).toBe("EMPTY");
  });

  it("an educator may file a guest under a member of their teams, not under a stranger", async () => {
    const { membro, educador } = await createTeamSetup();
    const stranger = await createMember("De fora");
    await signInAsPanel(educador);

    const ok = await create({ nome: "Convidada da Ana", responsavelId: membro._id.toString() });
    expect(ok.status).toBe(201);
    expect((await readJson<{ convidado: ConvidadoRow }>(ok)).convidado.responsavel.id).toBe(membro._id.toString());

    expect((await readJson<ErrorBody>(await create({ nome: "Intruso", responsavelId: stranger._id.toString() }))).code).toBe("OUTSIDE_SCOPE");
  });
});

// Each team works in its own project (Victor, 07/12/2026): an RM team and
// a testimony team side by side, and the testimony captain manages every
// guest of the team.
describe("the testimony team and its captain", () => {
  beforeAll(startDb);
  afterAll(stopDb);
  beforeEach(async () => {
    await clearDb();
    resetNextHeaders();
  });

  async function twoTeams() {
    const rm = await createTeamSetup();
    const capitao = await createMember("Capitão do Testemunho");
    const sara = await createMember("Sara");
    const hana = await createMember("Hana");
    const testemunho = await createProjeto({ nome: "Testemunho", tipo: "testemunho" });
    const equipe = await createEquipe(testemunho._id, { nome: "Equipe 01 – HJR", programa: "HJR", capitaoId: capitao._id, membroIds: [capitao._id, sara._id, hana._id] });
    return { rm, capitao, sara, hana, equipe };
  }

  it("each member sees the module of their team's project; the testimony captain is a captain", async () => {
    const { rm, capitao, sara } = await twoTeams();
    await signInAsPanel(rm.membro);
    expect((await readJson<PainelEu>(await getEu())).modulos).toEqual({ rm: true, testemunho: false, academia: false });
    await signInAsPanel(sara);
    expect((await readJson<PainelEu>(await getEu())).modulos).toEqual({ rm: false, testemunho: true, academia: false });
    await signInAsPanel(capitao);
    const eu = await readJson<PainelEu>(await getEu());
    expect(eu.papeis.capitao).toBe(true);
    expect(eu.modulos).toEqual({ rm: false, testemunho: true, academia: false });
  });

  it("the captain sees every guest of the team, hands one to another member and deletes one", async () => {
    const { rm, capitao, sara, hana } = await twoTeams();
    const daSara = await createConvidado(sara._id, { nome: "Convidado da Sara" });
    await createConvidado(hana._id, { nome: "Convidada da Hana" });
    await createConvidado(rm.membro._id, { nome: "De outra equipe" });

    await signInAsPanel(capitao);
    const todos = await readJson<{ convidados: ConvidadoRow[]; responsaveis: { id: string; nome: string }[] }>(await list());
    expect(todos.convidados.map((row) => row.nome).sort()).toEqual(["Convidada da Hana", "Convidado da Sara"]);
    expect(todos.convidados[0].equipe?.nome).toBe("Equipe 01 – HJR");
    // the captain's own name first, then the team
    expect(todos.responsaveis.map((item) => item.nome)).toEqual(["Capitão do Testemunho", "Hana", "Sara"]);

    // a new guest straight under a member of the team
    const criado = await create({ nome: "Novo para a Hana", responsavelId: hana._id.toString() });
    expect(criado.status).toBe(201);

    // handing Sara's guest to Hana leaves a note on the timeline
    const detalhe = await readJson<{ convidado: ConvidadoDetalhe }>(await detail(daSara._id.toString()));
    expect(detalhe.convidado.podeGerir).toBe(true);
    const moved = await readJson<{ convidado: ConvidadoDetalhe }>(await patch(daSara._id.toString(), { responsavelId: hana._id.toString(), proximoObjetivo: "Ligar no sábado" }));
    expect(moved.convidado).toMatchObject({ responsavel: { id: hana._id.toString(), nome: "Hana" }, proximoObjetivo: "Ligar no sábado" });
    expect(moved.convidado.acontecimentos[0]).toMatchObject({ tipo: "nota", texto: "Agora acompanhado(a) por Hana" });
    // ... but not to someone outside the team
    expect((await readJson<ErrorBody>(await patch(daSara._id.toString(), { responsavelId: rm.membro._id.toString() }))).code).toBe("OUTSIDE_SCOPE");

    // deleting takes the timeline with it
    expect((await remove(daSara._id.toString())).status).toBe(200);
    expect(await HjConvidado.exists({ _id: daSara._id })).toBeNull();
    expect(await HjAcontecimento.exists({ convidadoId: daSara._id })).toBeNull();
  });

  it("a plain member edits their own guest but neither hands it over nor touches a teammate's", async () => {
    const { sara, hana } = await twoTeams();
    const daSara = await createConvidado(sara._id, { nome: "Convidado da Sara" });
    const daHana = await createConvidado(hana._id, { nome: "Convidada da Hana" });

    await signInAsPanel(sara);
    const proprio = await readJson<{ convidado: ConvidadoDetalhe }>(await detail(daSara._id.toString()));
    expect(proprio.convidado).toMatchObject({ podeGerir: false, responsaveis: [] });
    expect((await readJson<{ responsaveis: unknown[] }>(await list())).responsaveis).toEqual([]);
    expect((await readJson<ErrorBody>(await patch(daSara._id.toString(), { responsavelId: hana._id.toString() }))).code).toBe("NOT_ALLOWED");
    expect((await detail(daHana._id.toString())).status).toBe(404);
    expect((await remove(daHana._id.toString())).status).toBe(404);
    // their own guest they may delete
    expect((await remove(daSara._id.toString())).status).toBe(200);
  });
it("a member of a testimony team only reads that project and team in the header", async () => {
    const { sara } = await twoTeams();
    await signInAsPanel(sara);
    const eu = await readJson<PainelEu>(await getEu());
    expect(eu.projeto?.nome).toBe("Testemunho");
    expect(eu.equipe?.nome).toBe("Equipe 01 – HJR");
  });

  it("someone in an RM team and a testimony team sees both modules and leads only the team they captain", async () => {
    const { rm, sara, equipe } = await twoTeams();
    // the RM captain is a plain member of the testimony team
    await equipe.updateOne({ $push: { membroIds: rm.capita._id } });
    const daSara = await createConvidado(sara._id, { nome: "Convidado da Sara" });
    const proprio = await createConvidado(rm.capita._id, { nome: "Convidado da Capitã" });

    await signInAsPanel(rm.capita);
    const eu = await readJson<PainelEu>(await getEu());
    expect(eu.modulos).toEqual({ rm: true, testemunho: true, academia: false });
    expect(eu.papeis.capitao).toBe(true);
    // the testimony teammates are not hers to manage
    expect((await detail(daSara._id.toString())).status).toBe(404);
    expect((await readJson<ErrorBody>(await patch(proprio._id.toString(), { responsavelId: sara._id.toString() }))).code).toBe("OUTSIDE_SCOPE");
    expect((await readJson<ErrorBody>(await create({ nome: "Para a Sara", responsavelId: sara._id.toString() }))).code).toBe("OUTSIDE_SCOPE");
    // her RM team still is
    expect((await create({ nome: "Para o membro", responsavelId: rm.membro._id.toString() })).status).toBe(201);
  });

  it("a plain member cannot file a guest under a teammate", async () => {
    const { sara, hana } = await twoTeams();
    await signInAsPanel(sara);
    const response = await create({ nome: "Para a Hana", responsavelId: hana._id.toString() });
    expect(response.status).toBe(404);
    expect((await readJson<ErrorBody>(response)).code).toBe("OUTSIDE_SCOPE");
    expect(await HjConvidado.countDocuments({ responsavelId: hana._id })).toBe(0);
  });
});

