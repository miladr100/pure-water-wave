"use client";

import { useState } from "react";
import { toast } from "sonner";

import { toastError } from "@/components/admin/helpers";
import { Chip } from "@/components/academy/chip";
import { AttemptReview } from "@/components/academy/exam-screen";
import { useLocale } from "@/components/academy/locale-provider";
import { useApi } from "@/components/academy/use-api";
import { Bar, Card, Eyebrow, Stat } from "@/components/painel/bits";
import { usePainelMessages } from "@/components/painel/use-painel";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/academy/api-client";
import type { AvaliacaoResultados, RespostasDoMembro } from "@/lib/avaliacoes/types";
import { cn } from "@/lib/utils";

type Linha = AvaliacaoResultados["linhas"][number];

// How the members who have the evaluation did: one row each with the
// attempt that counts, and how many got each question right.
export function Resultados({
  avaliacaoId,
  version,
  permiteRefazer,
}: {
  avaliacaoId: string;
  version: number;
  permiteRefazer: boolean;
}) {
  const t = usePainelMessages();
  const { t: ta } = useLocale();
  const [pedidos, setPedidos] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  // `version` changes when the assignments do: the rows are the assigned members
  const { data } = useApi<AvaliacaoResultados>(`/api/admin/avaliacoes/${avaliacaoId}/resultados?v=${version}.${pedidos}`);
  const [aberto, setAberto] = useState<Linha | null>(null);

  // An evaluation that is sat once can be opened again for one member.
  async function pedirRefazer(linha: Linha) {
    setBusy(linha.userId);
    try {
      await api(`/api/admin/avaliacoes/${avaliacaoId}/resultados/${linha.userId}/refazer`, {
        method: "PUT",
        body: { liberada: !linha.refazerLiberado },
      });
      toast.success(linha.refazerLiberado ? t.avaliacoes.retakeCancelled : t.avaliacoes.retakeAsked);
      setPedidos((current) => current + 1);
    } catch (error) {
      toastError(error, ta.common.error);
    } finally {
      setBusy(null);
    }
  }

  if (!data) {
    return (
      <Card>
        <Eyebrow>{t.avaliacoes.results}</Eyebrow>
        <Skeleton className="mt-4 h-32" />
      </Card>
    );
  }

  const { resumo, linhas, perguntas } = data;
  const comRespostas = perguntas.filter((pergunta) => pergunta.respostas > 0);

  return (
    <Card>
      <Eyebrow>{t.avaliacoes.results}</Eyebrow>
      {linhas.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{t.avaliacoes.resultsNone}</p>
      ) : (
        <div className="mt-4 space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label={t.avaliacoes.doneLabel} value={`${resumo.feitas}/${resumo.atribuidos}`} />
            <Stat label={t.avaliacoes.approvedLabel} value={resumo.comNota > 0 ? `${resumo.aprovados}/${resumo.comNota}` : "—"} />
            <Stat label={t.avaliacoes.averageLabel} value={resumo.mediaPct === null ? "—" : `${resumo.mediaPct}%`} />
          </div>

          <div className="-mx-2 overflow-x-auto">
            {/* a table from the tablet up; on a phone each member is a block, the buttons under the result */}
            <table className="block w-full border-separate border-spacing-0 text-sm sm:table">
              <thead className="hidden sm:table-header-group">
                <tr>
                  <th className="px-2 py-2 text-left font-medium text-muted-foreground">{t.avaliacoes.member}</th>
                  <th className="px-2 py-2 text-left font-medium text-muted-foreground">{t.avaliacoes.result}</th>
                  <th className="px-2 py-2" />
                </tr>
              </thead>
              <tbody className="block sm:table-row-group">
                {linhas.map((linha) => (
                  <tr key={linha.userId} className="block border-t border-border/60 py-2 sm:table-row sm:border-0 sm:py-0">
                    <td className="block px-2 py-1 sm:table-cell sm:border-t sm:border-border/60 sm:py-2.5">
                      <span className="block font-medium text-primary-deep">{linha.fullName}</span>
                      {linha.grupo ? <span className="block text-xs text-muted-foreground">{linha.grupo}</span> : null}
                    </td>
                    <td className="block px-2 py-1 sm:table-cell sm:border-t sm:border-border/60 sm:py-2.5">
                      {linha.resultado ? (
                        <span className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex min-w-14 justify-center rounded-full px-2.5 py-0.5 font-semibold tabular-nums",
                              linha.resultado.semNota ? "bg-secondary text-secondary-foreground" : linha.resultado.passed ? "bg-mint text-mint-foreground" : "bg-coral/15 text-coral",
                            )}
                          >
                            {linha.resultado.semNota ? t.avaliacoes.doneChip : `${linha.resultado.scorePct}%`}
                          </span>
                          {linha.resultado.pendingReviewCount > 0 ? (
                            <span className="text-xs text-muted-foreground">{t.avaliacoes.awaitingReview}</span>
                          ) : null}
                          {linha.refazerLiberado ? <Chip tone="primary">{t.avaliacoes.retakePending}</Chip> : null}
                          {linha.tentativas > 1 ? (
                            <span className="text-xs text-muted-foreground">{t.avaliacoes.attempts(linha.tentativas)}</span>
                          ) : null}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">{t.avaliacoes.notTaken}</span>
                      )}
                    </td>
                    <td className="block px-0 py-0 sm:table-cell sm:whitespace-nowrap sm:border-t sm:border-border/60 sm:px-2 sm:py-2.5 sm:text-right">
                      {linha.resultado ? (
                        <>
                          <Button type="button" variant="ghost" size="sm" onClick={() => setAberto(linha)}>
                            {t.avaliacoes.seeAnswers}
                          </Button>
                          {!permiteRefazer ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={busy === linha.userId}
                              onClick={() => void pedirRefazer(linha)}
                            >
                              {linha.refazerLiberado ? t.avaliacoes.cancelRetake : t.avaliacoes.askRetake}
                            </Button>
                          ) : null}
                        </>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {comRespostas.length > 0 ? (
            <div>
              <Eyebrow>{t.avaliacoes.byQuestion}</Eyebrow>
              <ol className="mt-3 space-y-3">
                {comRespostas.map((pergunta, index) => (
                  <li key={pergunta.id} className="grid gap-x-4 gap-y-1 sm:grid-cols-[minmax(0,1fr)_10rem_4.5rem] sm:items-center">
                    <span className="text-sm">
                      {index + 1}. {pergunta.texto}
                    </span>
                    <Bar value={pergunta.acertos} max={pergunta.respostas} />
                    <span className="text-sm tabular-nums text-muted-foreground sm:text-right">
                      {t.avaliacoes.rightOf(pergunta.acertos, pergunta.respostas)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>
      )}

      <Dialog open={aberto !== null} onOpenChange={(next) => !next && setAberto(null)}>
        <DialogContent className="max-h-[88vh] overflow-y-auto [overflow-wrap:anywhere] sm:max-w-2xl">
          {aberto ? <Respostas avaliacaoId={avaliacaoId} linha={aberto} /> : null}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function Respostas({ avaliacaoId, linha }: { avaliacaoId: string; linha: Linha }) {
  const t = usePainelMessages();
  const { t: ta } = useLocale();
  const { data } = useApi<RespostasDoMembro>(`/api/admin/avaliacoes/${avaliacaoId}/resultados/${linha.userId}`);
  // the sitting on screen: the one that counts until another is picked
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const tentativas = data?.tentativas ?? [];
  const atual = tentativas.find((item) => item.resultado.id === escolhida) ?? tentativas.find((item) => item.conta) ?? tentativas[0];

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t.avaliacoes.answersOf(linha.fullName)}</DialogTitle>
        <DialogDescription>
          {atual && atual.resultado.mcTotal > 0 ? ta.exam.score(atual.resultado.mcCorrect, atual.resultado.mcTotal, atual.resultado.scorePct) : linha.grupo}
        </DialogDescription>
      </DialogHeader>
      {tentativas.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {tentativas.map((item, index) => (
            <Button
              key={item.resultado.id}
              type="button"
              size="sm"
              variant={item === atual ? "default" : "outline"}
              className="rounded-full"
              onClick={() => setEscolhida(item.resultado.id)}
            >
              {t.avaliacoes.attemptN(tentativas.length - index, item.resultado.scorePct)}
              {item.conta ? ` · ${t.avaliacoes.counts}` : ""}
            </Button>
          ))}
        </div>
      ) : null}
      {atual ? <AttemptReview key={atual.resultado.id} result={atual.resultado} /> : <Skeleton className="h-40" />}
    </>
  );
}
