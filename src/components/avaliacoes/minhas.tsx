"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Chip } from "@/components/academy/chip";
import { useApi } from "@/components/academy/use-api";
import { Eyebrow, Failed, LoadingBlock } from "@/components/painel/bits";
import { PainelHeading } from "@/components/painel/painel-shell";
import { usePainelMessages } from "@/components/painel/use-painel";
import type { MinhaAvaliacao, MinhasAvaliacoes } from "@/lib/avaliacoes/types";

// The member's evaluations: what is still to do, then what is done with
// its result.
export function MinhasAvaliacoesScreen() {
  const t = usePainelMessages();
  const data = useApi<MinhasAvaliacoes>("/api/painel/avaliacoes");

  if (data.error) {
    return <Failed error={data.error} onRetry={data.reload} />;
  }
  if (data.loading || !data.data) {
    return <LoadingBlock />;
  }

  const { avaliacoes } = data.data;
  const paraFazer = avaliacoes.filter((item) => item.resultado === null || item.refazer);
  const feitas = avaliacoes.filter((item) => item.resultado !== null && !item.refazer);

  return (
    <div className="space-y-8 [overflow-wrap:anywhere]">
      <PainelHeading title={t.avaliacoes.myTitle} description={t.avaliacoes.myDescription} />
      {avaliacoes.length === 0 ? (
        <p className="rounded-3xl border border-border/60 bg-card p-6 text-muted-foreground shadow-card">{t.avaliacoes.none}</p>
      ) : null}
      {paraFazer.length > 0 ? <Grupo titulo={t.avaliacoes.todo} itens={paraFazer} /> : null}
      {feitas.length > 0 ? <Grupo titulo={t.avaliacoes.done} itens={feitas} /> : null}
    </div>
  );
}

function Grupo({ titulo, itens }: { titulo: string; itens: MinhaAvaliacao[] }) {
  return (
    <section>
      <Eyebrow>{titulo}</Eyebrow>
      <ul className="mt-3 grid gap-4 md:grid-cols-2">
        {itens.map((item) => (
          <li key={item.id}>
            <Cartao avaliacao={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Cartao({ avaliacao }: { avaliacao: MinhaAvaliacao }) {
  const t = usePainelMessages();
  const { resultado } = avaliacao;

  return (
    <Link
      href={`/painel/avaliacoes/${avaliacao.id}`}
      className="flex h-full flex-col gap-3 rounded-3xl border border-border/60 bg-card p-5 text-foreground shadow-card transition hover:-translate-y-0.5 hover:shadow-glow sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="font-display text-xl font-semibold leading-tight text-primary-deep">{avaliacao.titulo}</h2>
        {resultado ? (
          <span className="flex flex-wrap items-center gap-1.5">
            {resultado.semNota ? (
              <Chip tone="muted">{t.avaliacoes.doneChip}</Chip>
            ) : (
              <Chip tone={resultado.passed ? "mint" : "coral"}>
                {resultado.scorePct}% · {resultado.passed ? t.avaliacoes.passed : t.avaliacoes.notPassed}
              </Chip>
            )}
            {resultado.pendingReviewCount > 0 ? <Chip tone="muted">{t.avaliacoes.awaitingReview}</Chip> : null}
            {avaliacao.refazer ? <Chip tone="primary">{t.avaliacoes.retakeRequested}</Chip> : null}
          </span>
        ) : null}
      </div>
      {avaliacao.descricao ? <p className="line-clamp-2 text-sm text-muted-foreground">{avaliacao.descricao}</p> : null}
      <p className="text-sm text-muted-foreground">
        {[
          t.avaliacoes.questions(avaliacao.questionCount),
          avaliacao.temNota ? t.avaliacoes.minimum(avaliacao.passThreshold) : t.avaliacoes.noScore,
          avaliacao.permiteRefazer ? t.avaliacoes.retakesAllowed : t.avaliacoes.oneAttempt,
        ].join(" · ")}
      </p>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-primary">
        {avaliacao.refazer ? t.avaliacoes.retakeAction : resultado ? t.avaliacoes.seeResult : t.avaliacoes.start}
        <ArrowRight className="h-4 w-4" />
      </span>
    </Link>
  );
}
