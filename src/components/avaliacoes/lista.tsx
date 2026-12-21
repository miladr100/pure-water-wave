"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { toastError } from "@/components/admin/helpers";
import { Chip } from "@/components/academy/chip";
import { useLocale } from "@/components/academy/locale-provider";
import { useApi } from "@/components/academy/use-api";
import { Failed, LoadingBlock } from "@/components/painel/bits";
import { PainelHeading } from "@/components/painel/painel-shell";
import { usePainelMessages } from "@/components/painel/use-painel";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/academy/api-client";
import type { AvaliacaoLinha, AvaliacoesAdmin } from "@/lib/avaliacoes/types";

// Every evaluation the person works with: an administrator writes them,
// an educator finds the published ones to assign and follow.
export function AvaliacoesLista() {
  const t = usePainelMessages();
  const { t: ta } = useLocale();
  const router = useRouter();
  const data = useApi<AvaliacoesAdmin>("/api/admin/avaliacoes");
  const [open, setOpen] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [busy, setBusy] = useState(false);

  if (data.error) {
    return <Failed error={data.error} onRetry={data.reload} />;
  }
  if (data.loading || !data.data) {
    return <LoadingBlock />;
  }
  const { podeCriar, avaliacoes } = data.data;

  async function criar() {
    setBusy(true);
    try {
      const created = await api<{ id: string }>("/api/admin/avaliacoes", { method: "POST", body: { titulo } });
      router.push(`/admin/avaliacoes/${created.id}`);
    } catch (error) {
      toastError(error, ta.common.error);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 [overflow-wrap:anywhere]">
      <PainelHeading
        title={t.areas.avaliacoes}
        description={podeCriar ? t.avaliacoes.descriptionAdmin : t.avaliacoes.descriptionEducator}
        actions={
          podeCriar ? (
            <Button type="button" className="rounded-full" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              {t.avaliacoes.new}
            </Button>
          ) : null
        }
      />

      {avaliacoes.length === 0 ? (
        <p className="rounded-3xl border border-border/60 bg-card p-6 text-muted-foreground shadow-card">
          {podeCriar ? t.avaliacoes.noneAdmin : t.avaliacoes.noneEducator}
        </p>
      ) : (
        <ul className="space-y-3">
          {avaliacoes.map((item) => (
            <li key={item.id}>
              <Linha avaliacao={item} mostrarEstado={podeCriar} />
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={(next) => {
          if (busy) {
            return;
          }
          setOpen(next);
          if (!next) {
            setTitulo("");
          }
        }}>
        <DialogContent className="sm:max-w-md">
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              void criar();
            }}
          >
            <DialogHeader>
              <DialogTitle>{t.avaliacoes.new}</DialogTitle>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="avaliacao-titulo">{t.avaliacoes.titleLabel}</Label>
              <Input
                id="avaliacao-titulo"
                value={titulo}
                onChange={(event) => setTitulo(event.target.value)}
                placeholder={t.avaliacoes.titlePlaceholder}
                maxLength={160}
                autoFocus
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={busy}>
                {t.common.cancel}
              </Button>
              <Button type="submit" disabled={busy || !titulo.trim()}>
                {t.avaliacoes.create}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Linha({ avaliacao, mostrarEstado }: { avaliacao: AvaliacaoLinha; mostrarEstado: boolean }) {
  const t = usePainelMessages();

  return (
    <Link
      href={`/admin/avaliacoes/${avaliacao.id}`}
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-3xl border border-border/60 bg-card p-5 text-foreground shadow-card transition hover:-translate-y-0.5 hover:shadow-glow"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-lg font-semibold text-primary-deep">{avaliacao.titulo}</h2>
          {mostrarEstado ? (
            <Chip tone={avaliacao.publicada ? "mint" : "muted"}>{avaliacao.publicada ? t.avaliacoes.published : t.avaliacoes.draft}</Chip>
          ) : null}
          {avaliacao.paraCorrigir > 0 ? <Chip tone="coral">{t.avaliacoes.toCorrect(avaliacao.paraCorrigir)}</Chip> : null}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {[
            t.avaliacoes.questions(avaliacao.questionCount),
            avaliacao.temNota ? t.avaliacoes.minimum(avaliacao.passThreshold) : t.avaliacoes.noScore,
            avaliacao.permiteRefazer ? t.avaliacoes.retakesAllowed : t.avaliacoes.oneAttempt,
          ].join(" · ")}
        </p>
      </div>
      <p className="text-sm text-muted-foreground">
        {avaliacao.atribuidos === 0
          ? t.avaliacoes.noneAssigned
          : [
              t.avaliacoes.doneOf(avaliacao.feitas, avaliacao.atribuidos),
              avaliacao.comNota > 0 ? t.avaliacoes.approvedOf(avaliacao.aprovados, avaliacao.comNota) : null,
              avaliacao.mediaPct !== null ? t.avaliacoes.average(avaliacao.mediaPct) : null,
            ]
              .filter(Boolean)
              .join(" · ")}
      </p>
    </Link>
  );
}
