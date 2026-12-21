import type { AdminExam, AttemptResult } from "@/lib/academy/types";

// Avaliações: as provas das conferências. Um administrador escreve, um
// educador atribui aos membros das suas equipes, o membro responde.

export type ResultadoResumo = {
  tentativaId: string;
  scorePct: number;
  passed: boolean;
  // só respostas escritas: não há nota nem aprovação a mostrar
  semNota: boolean;
  pendingReviewCount: number;
  submittedAt: string;
};

// ---------- o membro ----------

export type MinhaAvaliacao = {
  id: string;
  titulo: string;
  descricao: string;
  questionCount: number;
  // false where every question is a written one: no score, no pass mark
  temNota: boolean;
  passThreshold: number;
  permiteRefazer: boolean;
  atribuidaEm: string;
  resultado: ResultadoResumo | null;
  // um educador pediu para refazer: volta para a lista do que há para fazer
  refazer: boolean;
};

export type MinhasAvaliacoes = { avaliacoes: MinhaAvaliacao[] };

// ---------- educadores e administradores ----------

export type AvaliacaoLinha = {
  id: string;
  titulo: string;
  publicada: boolean;
  questionCount: number;
  // false where every question is a written one: no score, no pass mark
  temNota: boolean;
  passThreshold: number;
  permiteRefazer: boolean;
  atribuidos: number;
  feitas: number;
  comNota: number;
  aprovados: number;
  mediaPct: number | null;
  paraCorrigir: number;
};

export type AvaliacoesAdmin = {
  // só administradores criam e editam
  podeCriar: boolean;
  avaliacoes: AvaliacaoLinha[];
};

export type AvaliacaoAdmin = {
  podeEditar: boolean;
  avaliacao: {
    id: string;
    titulo: string;
    descricao: string;
    passThreshold: number;
    permiteRefazer: boolean;
    publicada: boolean;
    questionCount: number;
  // false where every question is a written one: no score, no pass mark
  temNota: boolean;
    tentativas: number;
    // com as respostas certas: só para quem edita
    questions: AdminExam["questions"] | null;
  };
};

export type AvaliacaoBody = {
  titulo?: string;
  descricao?: string;
  passThreshold?: number;
  permiteRefazer?: boolean;
  publicada?: boolean;
  questions?: unknown;
};

export type AvaliacaoAtribuicoes = {
  // o administrador vê todos os membros; o educador, os das suas equipes
  todos: boolean;
  membros: {
    id: string;
    fullName: string;
    programa: string | null;
    turma: string;
    equipe: string;
    atribuida: boolean;
  }[];
};

export type AvaliacaoResultados = {
  // comNota: das feitas, as que têm nota (as só de respostas escritas não têm)
  resumo: { atribuidos: number; feitas: number; comNota: number; aprovados: number; mediaPct: number | null };
  linhas: {
    userId: string;
    fullName: string;
    grupo: string;
    tentativas: number;
    resultado: ResultadoResumo | null;
    // o educador liberou uma nova tentativa e o membro ainda não a usou
    refazerLiberado: boolean;
  }[];
  // quantos acertaram cada pergunta de múltipla escolha (melhor tentativa)
  perguntas: { id: string; texto: string; acertos: number; respostas: number }[];
};

// Todas as tentativas do membro, a mais recente primeiro; `conta` marca a
// que vale para o resultado (e a que o membro lê).
export type RespostasDoMembro = { fullName: string; tentativas: { conta: boolean; resultado: AttemptResult }[] };
