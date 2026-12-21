import { Types } from "mongoose";

import type { SessionPayload } from "@/lib/academy/auth";
import { addDays, daysBetween, todayInBrazil } from "@/lib/hj/dates";
import { liquido, media, novaMeta, recorde } from "@/lib/hj/rm";
import { confidencialDe, idadeEm, perfilDe, resumoDe, type HjDoc } from "@/lib/hj/perfil";
import { photoUrlOf } from "@/lib/academy/profile";
import { alertaDe } from "@/lib/hj/testemunho";
import type {
  ConvidadoDatas,
  Modulos,
  PessoaRow,
  ConvidadoRow,
  DespesaItem,
  DiaResumo,
  EquipeResumo,
  HjPrograma,
  Papeis,
  PessoaRef,
  ProjetoResumo,
  RelatorioEstado,
  RelatorioRow,
  RmResumo,
} from "@/lib/hj/types";
import { AcademyUser } from "@/models/academy-user";
import { HjConvidado } from "@/models/hj-convidado";
import { HjEquipe } from "@/models/hj-equipe";
import { HjProjeto } from "@/models/hj-projeto";
import { HjRelatorio } from "@/models/hj-relatorio";
import { hjConfiguracao } from "@/models/hj-configuracao";

// Everything the panel's routes share: who the person is inside the
// panel (member, captain, educator, administrator), which teams they may
// see, and how documents become the rows the screens render.

export type UserDoc = {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
  phone?: string;
  country?: string;
  city?: string;
  birthday?: Date | null;
  photoUpdatedAt?: Date | null;
  language?: string;
  role: "student" | "tutor";
  isAdmin?: boolean;
  verTodosMembros?: boolean;
  hj?: HjDoc | null;
  tutorNotes?: string;
  assignedTutorId?: Types.ObjectId | null;
  createdAt?: Date;
  lastSeenAt?: Date | null;
};

export type ProjetoDoc = {
  _id: Types.ObjectId;
  nome: string;
  tipo: "arrecadacao" | "testemunho";
  inicio: string;
  fim: string;
  ativo: boolean;
  diasDescanso: string[];
  moeda: string;
  metaDiariaPadraoCents: number;
  metaTotalCents: number;
  metasPrograma: { programa: HjPrograma; metaCents: number }[];
  regraNovaMeta: { fator: number; arredondarCents: number; minimoCents: number };
};

export type EquipeDoc = {
  _id: Types.ObjectId;
  projetoId: Types.ObjectId;
  nome: string;
  programa: HjPrograma;
  educadorId: Types.ObjectId | null;
  capitaoId: Types.ObjectId | null;
  membroIds: Types.ObjectId[];
  areaId?: Types.ObjectId | null;
  taxaEstadiaCents?: number;
};

export type RelatorioDoc = {
  _id: Types.ObjectId;
  projetoId: Types.ObjectId;
  equipeId: Types.ObjectId;
  membroId: Types.ObjectId;
  data: string;
  dinheiroCents: number;
  pixCents: number;
  despesasCents: number;
  despesasItens?: DespesaItem[];
  liquidoCents: number;
  itens: number;
  contatos: number;
  observacoes: string;
  estado: RelatorioEstado;
  motivoDevolucao: string;
  enviadoEm: Date;
  validadoPorId: Types.ObjectId | null;
  validadoEm: Date | null;
};

export type ConvidadoDoc = {
  _id: Types.ObjectId;
  responsavelId: Types.ObjectId;
  nome: string;
  telefone: string;
  cidade: string;
  origem: string;
  etapa: ConvidadoRow["etapa"];
  conferencias: number;
  ultimoContato: string | null;
  proximoObjetivo: string;
  notas: string;
  datas: Partial<ConvidadoDatas>;
  updatedAt?: Date;
};

// `hj.confidencial` rides along: only the educator routes ever send it out.
export const USER_FIELDS = "fullName email phone country city birthday photoUpdatedAt language role isAdmin verTodosMembros hj tutorNotes assignedTutorId createdAt lastSeenAt";

export const oid = (value: string | Types.ObjectId) =>
  typeof value === "string" ? new Types.ObjectId(value) : value;

export const sameId = (a: Types.ObjectId | string | null | undefined, b: Types.ObjectId | string | null | undefined) =>
  a != null && b != null && String(a) === String(b);

export function ref(user: Pick<UserDoc, "_id" | "fullName"> | null | undefined): PessoaRef | null {
  return user ? { id: user._id.toString(), nome: user.fullName } : null;
}

// A person as the people list shows them: photo, age, program, the one
// line per program. `equipe` is the team in the project at hand.
export function pessoaRow(user: UserDoc, equipe: EquipeDoc | null, hoje: string): PessoaRow {
  const perfil = perfilDe(user.hj);
  const educador = user.role === "tutor";
  return {
    id: user._id.toString(),
    nome: user.fullName,
    email: user.email,
    telefone: user.phone ?? "",
    pais: user.country ?? "",
    cidade: user.city ?? "",
    fotoUrl: photoUrlOf(user),
    idade: idadeEm(user.birthday, hoje),
    programa: perfil.programa ?? equipe?.programa ?? null,
    turma: perfil.turma,
    resumo: resumoDe({ ...perfil, programa: perfil.programa ?? equipe?.programa ?? null }, confidencialDe(user.hj), hoje),
    papeis: {
      membro: true,
      capitao: Boolean(equipe && sameId(equipe.capitaoId, user._id)),
      educador,
      administrador: educador && user.isAdmin === true,
    },
    verTodos: educador && (user.isAdmin === true || user.verTodosMembros === true),
    equipe: equipe ? { id: equipe._id.toString(), nome: equipe.nome, programa: equipe.programa } : null,
    criadoEm: (user.createdAt ?? new Date()).toISOString(),
    ultimoAcesso: user.lastSeenAt ? user.lastSeenAt.toISOString() : null,
  };
}

// ---------- who is this ----------

export type PanelContext = {
  session: SessionPayload;
  user: UserDoc;
  hoje: string;
  // the fundraising project: the one of the person's active RM team, else
  // the active RM project, else the most recent
  projeto: ProjetoDoc | null;
  // the member's team in that project, if any
  equipe: EquipeDoc | null;
  // the same pair for the testimony drive
  projetoTestemunho: ProjetoDoc | null;
  equipeTestemunho: EquipeDoc | null;
  // whether the person works in an active project of each type right now
  emProjetoAtivo: { rm: boolean; testemunho: boolean };
  papeis: Papeis;
};

// Several projects may be active at once, of either type, and each team
// works in its own (Victor, 07/12/2026 — replaces "one active at a time"
// of 15/11/2026): some teams can be on an RM while others are on a
// testimony drive. A member's panel follows their own team's project.

// The most recent active project of this type, or null when none is.
export async function projetoAtivo(tipo: "arrecadacao" | "testemunho") {
  return (await HjProjeto.findOne({ tipo, ativo: true }).sort({ inicio: -1 }).lean()) as ProjetoDoc | null;
}

// The project of this type the panel talks about when no team decides it:
// the most recent active one, else the most recent — so teams, the
// captain's role and the history stay after a project ends.
export async function activeProject(tipo: "arrecadacao" | "testemunho" = "arrecadacao") {
  return (await projetoAtivo(tipo)) ?? ((await HjProjeto.findOne({ tipo }).sort({ inicio: -1 }).lean()) as ProjetoDoc | null);
}

export async function activeProjects() {
  return (await HjProjeto.find({ ativo: true }).sort({ inicio: -1 }).lean()) as ProjetoDoc[];
}

// The person's team and project of one type: their team in an active
// project of that type, else their team in the fallback project.
async function ladoDe(
  userId: Types.ObjectId,
  tipo: ProjetoDoc["tipo"],
  ativos: ProjetoDoc[],
  minhas: EquipeDoc[],
): Promise<{ projeto: ProjetoDoc | null; equipe: EquipeDoc | null; ativo: boolean }> {
  for (const projeto of ativos) {
    if (projeto.tipo !== tipo) continue;
    const equipe = minhas.find((item) => sameId(item.projetoId, projeto._id));
    if (equipe) {
      return { projeto, equipe, ativo: true };
    }
  }
  const projeto = await activeProject(tipo);
  const equipe = projeto ? ((await HjEquipe.findOne({ projetoId: projeto._id, membroIds: userId }).lean()) as EquipeDoc | null) : null;
  return { projeto, equipe, ativo: false };
}

export async function loadContext(session: SessionPayload): Promise<PanelContext | null> {
  const user = (await AcademyUser.findById(session.userId).select(USER_FIELDS).lean()) as UserDoc | null;
  if (!user) {
    return null;
  }

  const ativos = await activeProjects();
  const minhas = ativos.length
    ? ((await HjEquipe.find({ projetoId: { $in: ativos.map((item) => item._id) }, membroIds: user._id }).lean()) as EquipeDoc[])
    : [];
  const rm = await ladoDe(user._id, "arrecadacao", ativos, minhas);
  const testemunho = await ladoDe(user._id, "testemunho", ativos, minhas);

  const educador = user.role === "tutor";
  const papeis: Papeis = {
    membro: true,
    capitao: [rm.equipe, testemunho.equipe].some((equipe) => Boolean(equipe && sameId(equipe.capitaoId, user._id))),
    educador,
    administrador: educador && user.isAdmin === true,
  };

  return {
    session,
    user,
    hoje: todayInBrazil(),
    projeto: rm.projeto,
    equipe: rm.equipe,
    projetoTestemunho: testemunho.projeto,
    equipeTestemunho: testemunho.equipe,
    emProjetoAtivo: { rm: rm.ativo, testemunho: testemunho.ativo },
    papeis,
  };
}

// Which modules a person sees in the switch. Educators always see both.
// A member sees the module of the project their team works in: RM unless
// their only active team is on a testimony drive; testimony when their
// team is on one — or as the administrator sets it (always / hidden,
// docs/painel/decisoes-pendentes.md, Milad 13/11).
export async function modulosDe(context: PanelContext): Promise<Modulos> {
  const config = await hjConfiguracao();
  // the academy is on or off for everyone, educators included
  const academia = config.modulos.academia === "visivel";
  if (context.papeis.educador) {
    return { rm: true, testemunho: true, academia };
  }
  const testemunho =
    config.modulos.testemunho === "visivel" ? true : config.modulos.testemunho === "oculto" ? false : context.emProjetoAtivo.testemunho;
  const rm = context.emProjetoAtivo.rm || !context.emProjetoAtivo.testemunho;
  return { rm, testemunho, academia };
}

// The projects whose teams the person's screens count: every active one,
// plus the two the context falls back to.
export async function projetosEmFoco(context: PanelContext) {
  const ids = new Map<string, Types.ObjectId>();
  for (const projeto of [...(await activeProjects()), context.projeto, context.projetoTestemunho]) {
    if (projeto) ids.set(projeto._id.toString(), projeto._id);
  }
  return [...ids.values()];
}

// Teams whose members a person may follow: their own as captain; every
// team of the project as educator or administrator (docs/painel/P4:
// "educador/administrador, todos"). Validating a report is narrower — see
// canValidate. `projetoId` may be one project or several.
export async function teamsInScope(context: PanelContext, projetoId?: Types.ObjectId | Types.ObjectId[] | null) {
  const filter: Record<string, unknown> = {};
  if (Array.isArray(projetoId)) {
    filter.projetoId = { $in: projetoId };
  } else if (projetoId) {
    filter.projetoId = projetoId;
  }
  if (context.papeis.administrador || context.papeis.educador) {
    return (await HjEquipe.find(filter).lean()) as EquipeDoc[];
  }
  return (await HjEquipe.find({ ...filter, capitaoId: context.user._id }).lean()) as EquipeDoc[];
}

// Who may validate a member's report: the team's captain (but not their
// own — the educator does that), the team's educator, any administrator.
export function canValidate(context: PanelContext, equipe: EquipeDoc, membroId: Types.ObjectId | string) {
  if (context.papeis.administrador) {
    return true;
  }
  if (context.papeis.educador && sameId(equipe.educadorId, context.user._id)) {
    return true;
  }
  return sameId(equipe.capitaoId, context.user._id) && !sameId(membroId, context.user._id);
}

// ---------- shaping ----------

export function projetoResumo(doc: ProjetoDoc, hoje: string): ProjetoResumo {
  const dias = daysBetween(doc.inicio, doc.fim);
  const passados = dias.filter((dia) => dia <= hoje).length;
  return {
    id: doc._id.toString(),
    nome: doc.nome,
    tipo: doc.tipo,
    inicio: doc.inicio,
    fim: doc.fim,
    ativo: doc.ativo,
    hoje,
    diaAtual: Math.min(Math.max(passados, 0), dias.length),
    totalDias: dias.length,
    diasDescanso: doc.diasDescanso ?? [],
    moeda: doc.moeda ?? "BRL",
  };
}

export async function usersById(ids: Iterable<Types.ObjectId | string>) {
  const unique = [...new Set([...ids].map(String))].map((id) => new Types.ObjectId(id));
  const docs = (await AcademyUser.find({ _id: { $in: unique } }).select(USER_FIELDS).lean()) as UserDoc[];
  return new Map(docs.map((doc) => [doc._id.toString(), doc]));
}

export function equipeResumo(equipe: EquipeDoc, users: Map<string, UserDoc>): EquipeResumo {
  return {
    id: equipe._id.toString(),
    nome: equipe.nome,
    programa: equipe.programa,
    capitao: ref(equipe.capitaoId ? users.get(String(equipe.capitaoId)) : null),
    educador: ref(equipe.educadorId ? users.get(String(equipe.educadorId)) : null),
  };
}

// The expenses of a report by category. One sent before the categories
// existed (or by a client that only knows the total) is a single "outros".
export function despesasItensDe(doc: Pick<RelatorioDoc, "despesasCents" | "despesasItens">): DespesaItem[] {
  const itens = (doc.despesasItens ?? []).map((item) => ({ categoria: item.categoria, valorCents: item.valorCents }));
  if (itens.length > 0) {
    return itens;
  }
  return doc.despesasCents > 0 ? [{ categoria: "outros", valorCents: doc.despesasCents }] : [];
}

export function relatorioRow(
  doc: RelatorioDoc,
  users: Map<string, UserDoc>,
  equipes: Map<string, EquipeDoc>,
): RelatorioRow {
  const membro = users.get(String(doc.membroId));
  const equipe = equipes.get(String(doc.equipeId));
  return {
    id: doc._id.toString(),
    data: doc.data,
    dinheiroCents: doc.dinheiroCents,
    pixCents: doc.pixCents,
    despesasCents: doc.despesasCents,
    despesasItens: despesasItensDe(doc),
    liquidoCents: doc.liquidoCents,
    itens: doc.itens,
    contatos: doc.contatos,
    observacoes: doc.observacoes ?? "",
    estado: doc.estado,
    motivoDevolucao: doc.motivoDevolucao ?? "",
    enviadoEm: doc.enviadoEm.toISOString(),
    validadoPor: ref(doc.validadoPorId ? users.get(String(doc.validadoPorId)) : null),
    validadoEm: doc.validadoEm ? doc.validadoEm.toISOString() : null,
    membro: { id: String(doc.membroId), nome: membro?.fullName ?? "—" },
    equipe: {
      id: String(doc.equipeId),
      nome: equipe?.nome ?? "—",
      programa: equipe?.programa ?? "HJA",
    },
  };
}

// The days the spreadsheet counts: validated or sent (a returned report is
// not a result until it is corrected).
export function countsAsResult(estado: RelatorioEstado) {
  return estado !== "devolvido";
}

export function rmResumo(projeto: ProjetoDoc, relatorios: RelatorioDoc[], hoje: string): RmResumo {
  const validos = relatorios.filter((item) => countsAsResult(item.estado));
  const valores = validos.map((item) => item.liquidoCents);
  const mediaCents = media(valores);
  const byDay = new Map(relatorios.map((item) => [item.data, item]));
  const descanso = new Set(projeto.diasDescanso ?? []);

  const ultimos7: DiaResumo[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const data = addDays(hoje, -offset);
    const doc = byDay.get(data);
    ultimos7.push({
      data,
      descanso: descanso.has(data),
      liquidoCents: doc && countsAsResult(doc.estado) ? doc.liquidoCents : null,
      estado: doc?.estado ?? null,
    });
  }

  return {
    metaCents: novaMeta(mediaCents, projeto.regraNovaMeta, projeto.metaDiariaPadraoCents, validos.length),
    mediaCents,
    recordeCents: recorde(valores),
    totalCents: valores.reduce((sum, value) => sum + value, 0),
    diasEnviados: validos.length,
    ultimos7,
  };
}

export function computeLiquido(body: { dinheiroCents: number; pixCents: number; despesasCents: number }) {
  return liquido(body.dinheiroCents, body.pixCents, body.despesasCents);
}

export function convidadoRow(
  doc: ConvidadoDoc,
  users: Map<string, UserDoc>,
  equipeDe: (membroId: string) => EquipeDoc | undefined,
  hoje: string,
): ConvidadoRow {
  const responsavel = users.get(String(doc.responsavelId));
  const equipe = equipeDe(String(doc.responsavelId));
  const datas: ConvidadoDatas = {
    primeiroContato: doc.datas?.primeiroContato ?? null,
    gateway: doc.datas?.gateway ?? null,
    fichaAssinada: doc.datas?.fichaAssinada ?? null,
    inicioSistema1: doc.datas?.inicioSistema1 ?? null,
    fimSistema1: doc.datas?.fimSistema1 ?? null,
    inicioSistema2: doc.datas?.inicioSistema2 ?? null,
    jardim: doc.datas?.jardim ?? null,
  };
  return {
    id: doc._id.toString(),
    nome: doc.nome,
    telefone: doc.telefone ?? "",
    cidade: doc.cidade ?? "",
    origem: doc.origem ?? "",
    etapa: doc.etapa,
    conferencias: doc.conferencias ?? 0,
    ultimoContato: doc.ultimoContato ?? null,
    proximoObjetivo: doc.proximoObjetivo ?? "",
    responsavel: { id: String(doc.responsavelId), nome: responsavel?.fullName ?? "—" },
    equipe: equipe ? { id: equipe._id.toString(), nome: equipe.nome, programa: equipe.programa } : null,
    alerta: alertaDe({ etapa: doc.etapa, conferencias: doc.conferencias ?? 0, ultimoContato: doc.ultimoContato ?? null, datas }, hoje),
    datas,
    atualizadoEm: (doc.updatedAt ?? new Date()).toISOString(),
  };
}

// Members a person may see guests of: themselves, everyone in the teams
// they follow (captain, educator), everyone at all for an administrator.
// `equipes` also carries the person's own team, so their guests show it.
export async function membersInScope(context: PanelContext) {
  const ids = new Set<string>([context.user._id.toString()]);
  const followed = await teamsInScope(context, await projetosEmFoco(context));
  for (const equipe of followed) {
    for (const id of equipe.membroIds) {
      ids.add(String(id));
    }
  }
  const equipes = [...followed];
  for (const own of [context.equipeTestemunho, context.equipe]) {
    if (own && !equipes.some((equipe) => sameId(equipe._id, own._id))) {
      equipes.push(own);
    }
  }
  // guests belong to the testimony: a member in teams of both kinds shows
  // under the testimony one (equipeLookup keeps the last team it meets)
  const testemunhoIds = new Set(
    [...(await activeProjects()), context.projetoTestemunho].filter((item) => item?.tipo === "testemunho").map((item) => item!._id.toString()),
  );
  equipes.sort((a, b) => Number(testemunhoIds.has(String(a.projetoId))) - Number(testemunhoIds.has(String(b.projetoId))));
  if (context.papeis.administrador) {
    const everyone = (await AcademyUser.find().select("_id").lean()) as { _id: Types.ObjectId }[];
    for (const user of everyone) {
      ids.add(user._id.toString());
    }
  }
  return { ids, equipes };
}

export function equipeLookup(equipes: EquipeDoc[]) {
  const byMember = new Map<string, EquipeDoc>();
  for (const equipe of equipes) {
    for (const id of equipe.membroIds) {
      byMember.set(String(id), equipe);
    }
  }
  return (membroId: string) => byMember.get(membroId);
}

export async function guestsOf(ids: Iterable<string>) {
  const list = [...ids].map((id) => new Types.ObjectId(id));
  return (await HjConvidado.find({ responsavelId: { $in: list } }).sort({ updatedAt: -1 }).lean()) as ConvidadoDoc[];
}

export async function reportsOf(projetoId: Types.ObjectId, filter: Record<string, unknown> = {}) {
  return (await HjRelatorio.find({ projetoId, ...filter }).sort({ data: 1 }).lean()) as RelatorioDoc[];
}

// Who may manage a guest beyond its own member — change the details,
// hand it to another member of the team, delete it: the captain of the
// member's team, an educator, an administrator (Victor, 07/12/2026: the
// testimony captain sees and manages every guest of the team).
export function podeGerirConvidado(context: PanelContext, responsavelId: Types.ObjectId | string, equipes: EquipeDoc[]) {
  if (context.papeis.educador || context.papeis.administrador) {
    return true;
  }
  return equipes.some(
    (equipe) => sameId(equipe.capitaoId, context.user._id) && equipe.membroIds.some((id) => sameId(id, responsavelId)),
  );
}

// The members a guest may be filed under by this person: everyone in the
// teams they lead or follow (their own name first), none for a plain member.
export async function responsaveisPossiveis(context: PanelContext, equipes: EquipeDoc[]): Promise<PessoaRef[]> {
  const lideradas =
    context.papeis.educador || context.papeis.administrador
      ? equipes
      : equipes.filter((equipe) => sameId(equipe.capitaoId, context.user._id));
  if (lideradas.length === 0) {
    return [];
  }
  const ids = new Set(lideradas.flatMap((equipe) => equipe.membroIds.map(String)));
  ids.delete(context.user._id.toString());
  const users = await usersById(ids);
  const outros = [...users.values()]
    .map((user) => ({ id: user._id.toString(), nome: user.fullName }))
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt"));
  return [{ id: context.user._id.toString(), nome: context.user.fullName }, ...outros];
}
