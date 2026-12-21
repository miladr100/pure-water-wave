"use client";

import { ArrowLeft, Eye, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type RefObject } from "react";
import { toast } from "sonner";

import { isPersistedId, toastError } from "@/components/admin/helpers";
import { newQuestion, QuestionEditor, type EditableQuestion } from "@/components/admin/question-editor";
import { Chip } from "@/components/academy/chip";
import { useLocale } from "@/components/academy/locale-provider";
import { useApi } from "@/components/academy/use-api";
import { Atribuicoes } from "@/components/avaliacoes/atribuicoes";
import { Resultados } from "@/components/avaliacoes/resultados";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import { Card, Eyebrow, Failed, LoadingBlock } from "@/components/painel/bits";
import { PainelHeading } from "@/components/painel/painel-shell";
import { usePainelMessages } from "@/components/painel/use-painel";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/academy/api-client";
import type { AvaliacaoAdmin, AvaliacaoBody } from "@/lib/avaliacoes/types";

type Avaliacao = AvaliacaoAdmin["avaliacao"];

// One evaluation. An administrator writes it here (text, rules, questions)
// and publishes it; an educator finds what it is, who has it and how they
// did. Both assign it and read the results.
export function AvaliacaoDetalhe({ id }: { id: string }) {
  const t = usePainelMessages();
  const { t: ta } = useLocale();
  const router = useRouter();
  const loaded = useApi<AvaliacaoAdmin>(`/api/admin/avaliacoes/${id}`);
  const [saved, setSaved] = useState<AvaliacaoAdmin | null>(null);
  const [busy, setBusy] = useState(false);
  const [atribuicoesVersion, setAtribuicoesVersion] = useState(0);
  // What the form holds right now, so that publishing saves it too instead
  // of publishing the last saved copy and dropping what was typed.
  const formulario = useRef<(() => AvaliacaoBody) | null>(null);
  // typed and not saved yet: asked about before leaving the page
  const porSalvar = useRef(false);

  if (loaded.error) {
    return <Failed error={loaded.error} onRetry={loaded.reload} />;
  }
  const data = saved ?? loaded.data;
  if (!data) {
    return <LoadingBlock />;
  }
  const { avaliacao, podeEditar } = data;

  async function patch(body: AvaliacaoBody) {
    setBusy(true);
    try {
      setSaved(await api<AvaliacaoAdmin>(`/api/admin/avaliacoes/${id}`, { method: "PATCH", body }));
      toast.success(ta.admin.saved);
    } catch (error) {
      toastError(error, ta.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function excluir() {
    setBusy(true);
    try {
      await api(`/api/admin/avaliacoes/${id}`, { method: "DELETE" });
      router.push("/admin/avaliacoes");
    } catch (error) {
      toastError(error, ta.common.error);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 [overflow-wrap:anywhere]">
      <Link
        href="/admin/avaliacoes"
        className="inline-flex min-h-10 items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.areas.avaliacoes}
      </Link>

      <PainelHeading
        title={avaliacao.titulo}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {podeEditar ? (
              <Chip tone={avaliacao.publicada ? "mint" : "muted"}>{avaliacao.publicada ? t.avaliacoes.published : t.avaliacoes.draft}</Chip>
            ) : null}
            <span>
              {[
                t.avaliacoes.questions(avaliacao.questionCount),
                avaliacao.temNota ? t.avaliacoes.minimum(avaliacao.passThreshold) : t.avaliacoes.noScore,
                avaliacao.permiteRefazer ? t.avaliacoes.retakesAllowed : t.avaliacoes.oneAttempt,
              ].join(" · ")}
            </span>
          </span>
        }
        actions={
          <>
            {avaliacao.questionCount > 0 ? (
              <Button asChild variant="outline" className="rounded-full">
                <Link
                  href={`/admin/avaliacoes/${id}/previa`}
                >
                  <Eye className="h-4 w-4" />
                  {t.avaliacoes.preview}
                </Link>
              </Button>
            ) : null}
            {podeEditar ? (
              <Button
                type="button"
                variant={avaliacao.publicada ? "outline" : "default"}
                className="rounded-full"
                disabled={busy}
                onClick={() => void patch({ ...(formulario.current?.() ?? {}), publicada: !avaliacao.publicada })}
              >
                {avaliacao.publicada ? t.avaliacoes.unpublish : t.avaliacoes.publish}
              </Button>
            ) : null}
          </>
        }
      />

      {!podeEditar && avaliacao.descricao ? (
        <Card>
          <p className="whitespace-pre-line text-[15px] leading-relaxed">{avaliacao.descricao}</p>
        </Card>
      ) : null}

      {podeEditar && avaliacao.questions ? (
        // Keyed on what was saved: a save redraws the form from the server's
        // copy (the questions get their real ids), typing never does.
        <Formulario
          key={JSON.stringify(avaliacao)}
          avaliacao={avaliacao}
          questions={avaliacao.questions}
          busy={busy}
          onSave={patch}
          bodyRef={formulario}
          dirtyRef={porSalvar}
        />
      ) : null}

      <Atribuicoes avaliacaoId={id} publicada={avaliacao.publicada} onChanged={() => setAtribuicoesVersion((current) => current + 1)} />
      <Resultados avaliacaoId={id} version={atribuicoesVersion} permiteRefazer={avaliacao.permiteRefazer} />

      {podeEditar ? (
        <div className="flex justify-end">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button type="button" variant="ghost" size="sm" className="text-destructive" disabled={busy}>
                <Trash2 className="h-4 w-4" />
                {ta.common.delete}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t.avaliacoes.deleteTitle}</AlertDialogTitle>
                <AlertDialogDescription>{t.avaliacoes.deleteBody}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
                <AlertDialogAction onClick={() => void excluir()}>{ta.common.delete}</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ) : null}
    </div>
  );
}

function Formulario({
  avaliacao,
  questions: initial,
  busy,
  onSave,
  bodyRef,
  dirtyRef,
}: {
  bodyRef: RefObject<(() => AvaliacaoBody) | null>;
  dirtyRef: RefObject<boolean>;
  avaliacao: Avaliacao;
  questions: EditableQuestion[];
  busy: boolean;
  onSave: (body: AvaliacaoBody) => Promise<void>;
}) {
  const t = usePainelMessages();
  const { t: ta } = useLocale();
  const [titulo, setTitulo] = useState(avaliacao.titulo);
  const [descricao, setDescricao] = useState(avaliacao.descricao);
  // kept as typed: an empty field is an empty field, not zero
  const [passThreshold, setPassThreshold] = useState(String(avaliacao.passThreshold));
  const thresholdOk = /^\d{1,3}$/.test(passThreshold.trim()) && Number(passThreshold) <= 100;
  const [permiteRefazer, setPermiteRefazer] = useState(avaliacao.permiteRefazer);
  const [questions, setQuestions] = useState<EditableQuestion[]>(initial);

  function mover(index: number, direction: -1 | 1) {
    setQuestions((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  // Ids that exist in the database go back so earlier answers keep
  // matching; the temporary ones are dropped and the server mints new.
  function body(): AvaliacaoBody {
    return {
      titulo,
      descricao,
      passThreshold: (thresholdOk ? Number(passThreshold) : passThreshold) as number,
      permiteRefazer,
      questions: questions.map((question) => ({
        ...question,
        id: isPersistedId(question.id) ? question.id : undefined,
        options: question.options.map((option) => ({ ...option, id: isPersistedId(option.id) ? option.id : undefined })),
      })),
    };
  }

  // The form as it was drawn, to tell whether anything was typed since.
  const atual = JSON.stringify(body());
  const [inicial] = useState(atual);
  const dirty = atual !== inicial;

  useEffect(() => {
    bodyRef.current = body;
    dirtyRef.current = dirty;
    return () => {
      bodyRef.current = null;
      dirtyRef.current = false;
    };
  });

  useLeaveGuard(dirty, t.avaliacoes.unsavedConfirm);

  function salvar() {
    if (!thresholdOk) {
      toast.error(t.avaliacoes.thresholdInvalid);
      return;
    }
    return onSave(body());
  }

  return (
    <Card className="space-y-6">
      {avaliacao.tentativas > 0 ? (
        <p className="rounded-2xl bg-accent/70 px-4 py-2 text-sm text-accent-foreground">{t.avaliacoes.hasAttemptsNote}</p>
      ) : null}
      <div className="space-y-4">
        <Eyebrow>{t.avaliacoes.settings}</Eyebrow>
        <div className="space-y-2">
          <Label htmlFor="avaliacao-titulo">{t.avaliacoes.titleLabel}</Label>
          <Input id="avaliacao-titulo" value={titulo} onChange={(event) => setTitulo(event.target.value)} maxLength={160} disabled={busy} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="avaliacao-descricao">{t.avaliacoes.descriptionLabel}</Label>
          <Textarea
            id="avaliacao-descricao"
            value={descricao}
            onChange={(event) => setDescricao(event.target.value)}
            rows={2}
            maxLength={2000}
            disabled={busy}
          />
          <p className="text-xs text-muted-foreground">{t.avaliacoes.descriptionHint}</p>
        </div>
        <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
          <div className="space-y-2">
            <Label htmlFor="avaliacao-minimo">{t.avaliacoes.passThreshold}</Label>
            <Input
              id="avaliacao-minimo"
              type="number"
              min={0}
              max={100}
              step={1}
              inputMode="numeric"
              value={passThreshold}
              onChange={(event) => setPassThreshold(event.target.value)}
              aria-invalid={!thresholdOk}
              className="w-28"
              disabled={busy}
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-3 pt-7 text-sm font-medium">
              <Switch checked={permiteRefazer} onCheckedChange={setPermiteRefazer} disabled={busy} />
              {t.avaliacoes.allowRetakes}
            </label>
            <p className="text-xs text-muted-foreground">{t.avaliacoes.allowRetakesHint}</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <Eyebrow>
          {t.avaliacoes.questionsTitle} · {questions.length}
        </Eyebrow>
        {questions.map((question, index) => (
          <QuestionEditor
            key={question.id}
            question={question}
            index={index}
            total={questions.length}
            disabled={busy}
            onChange={(next) => setQuestions((current) => current.map((item) => (item.id === next.id ? next : item)))}
            onRemove={() => setQuestions((current) => current.filter((item) => item.id !== question.id))}
            onMove={(direction) => mover(index, direction)}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setQuestions((current) => [...current, newQuestion()])}>
          <Plus className="h-4 w-4" />
          {ta.admin.newQuestion}
        </Button>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-muted-foreground">{avaliacao.publicada ? t.avaliacoes.publishedHint : t.avaliacoes.draftHint}</p>
          <Button type="button" className="rounded-full" disabled={busy || !titulo.trim()} onClick={() => void salvar()}>
            {busy ? t.common.saving : t.common.save}
          </Button>
        </div>
      </div>
    </Card>
  );
}
