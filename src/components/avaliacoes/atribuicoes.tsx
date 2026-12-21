"use client";

import { Search, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { toastError } from "@/components/admin/helpers";
import { useLocale } from "@/components/academy/locale-provider";
import { useApi } from "@/components/academy/use-api";
import { Card, Eyebrow } from "@/components/painel/bits";
import { usePainelMessages } from "@/components/painel/use-painel";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/academy/api-client";
import type { AvaliacaoAtribuicoes } from "@/lib/avaliacoes/types";

type Membro = AvaliacaoAtribuicoes["membros"][number];

// team · programme · class, without saying twice what the team's name already says
const grupoDe = (membro: Membro) =>
  [membro.equipe, membro.programa, membro.turma]
    .filter((parte, index, partes) => parte && !partes.slice(0, index).some((antes) => antes === parte))
    .join(" · ");
const semAcento = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// Who sits the evaluation. An educator picks among the members of their
// teams, an administrator among everyone. The search also matches team,
// programme and class, so a whole class is one search and one "select all".
export function Atribuicoes({
  avaliacaoId,
  publicada,
  onChanged,
}: {
  avaliacaoId: string;
  publicada: boolean;
  onChanged: () => void;
}) {
  const t = usePainelMessages();
  const { t: ta } = useLocale();
  const path = `/api/admin/avaliacoes/${avaliacaoId}/atribuicoes`;
  const loaded = useApi<AvaliacaoAtribuicoes>(path);
  const [saved, setSaved] = useState<AvaliacaoAtribuicoes | null>(null);
  const data = saved ?? loaded.data ?? null;
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  const atribuidos = useMemo(() => data?.membros.filter((membro) => membro.atribuida) ?? [], [data]);
  const visiveis = useMemo(() => {
    const palavras = semAcento(search).split(/\s+/).filter(Boolean);
    return (data?.membros ?? []).filter((membro) => {
      const texto = semAcento(`${membro.fullName} ${grupoDe(membro)}`);
      return palavras.every((palavra) => texto.includes(palavra));
    });
  }, [data, search]);
  const todosMarcados = visiveis.length > 0 && visiveis.every((membro) => selected.has(membro.id));

  function abrir() {
    setSelected(new Set(atribuidos.map((membro) => membro.id)));
    setSearch("");
    setOpen(true);
  }

  function marcar(id: string, checked: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function marcarVisiveis() {
    setSelected((current) => {
      const next = new Set(current);
      for (const membro of visiveis) {
        if (todosMarcados) next.delete(membro.id);
        else next.add(membro.id);
      }
      return next;
    });
  }

  async function salvar() {
    setBusy(true);
    try {
      setSaved(await api<AvaliacaoAtribuicoes>(path, { method: "PUT", body: { userIds: [...selected] } }));
      toast.success(ta.admin.saved);
      setOpen(false);
      onChanged();
    } catch (error) {
      toastError(error, ta.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Eyebrow>{t.avaliacoes.members}</Eyebrow>
          <p className="mt-1 text-sm text-muted-foreground">{data?.todos ? t.avaliacoes.membersAdmin : t.avaliacoes.membersEducator}</p>
        </div>
        <Button type="button" className="rounded-full" disabled={!data || !publicada || data.membros.length === 0} onClick={abrir}>
          <UserPlus className="h-4 w-4" />
          {t.avaliacoes.assign}
        </Button>
      </div>

      <div className="mt-4">
        {!data ? (
          <Skeleton className="h-10" />
        ) : !publicada ? (
          <p className="text-sm text-muted-foreground">{t.avaliacoes.publishFirst}</p>
        ) : data.membros.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.avaliacoes.noMembers}</p>
        ) : atribuidos.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.avaliacoes.noneAssigned}</p>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-medium text-primary-deep">{t.avaliacoes.assignedCount(atribuidos.length)}</p>
            <ul className="flex flex-wrap gap-2">
              {atribuidos.map((membro) => (
                <li key={membro.id} className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                  {membro.fullName}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
        <DialogContent className="flex max-h-[85vh] flex-col gap-4 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t.avaliacoes.assign}</DialogTitle>
          </DialogHeader>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.avaliacoes.search}
              aria-label={t.avaliacoes.search}
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium text-primary-deep">{t.avaliacoes.selectedCount(selected.size)}</span>
            {visiveis.length > 0 ? (
              <Button type="button" variant="ghost" size="sm" onClick={marcarVisiveis}>
                {todosMarcados ? t.avaliacoes.clearAll(visiveis.length) : t.avaliacoes.selectAll(visiveis.length)}
              </Button>
            ) : null}
          </div>

          <ul className="-mx-2 min-h-0 flex-1 divide-y divide-border/60 overflow-y-auto px-2">
            {visiveis.length === 0 ? (
              <li className="py-6 text-center text-sm text-muted-foreground">{t.avaliacoes.noMatch}</li>
            ) : (
              visiveis.map((membro) => (
                <li key={membro.id}>
                  <label className="flex cursor-pointer items-center gap-3 py-2.5">
                    <Checkbox checked={selected.has(membro.id)} onCheckedChange={(checked) => marcar(membro.id, checked === true)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{membro.fullName}</span>
                      {grupoDe(membro) ? <span className="block truncate text-xs text-muted-foreground">{grupoDe(membro)}</span> : null}
                    </span>
                  </label>
                </li>
              ))
            )}
          </ul>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={busy}>
              {t.common.cancel}
            </Button>
            <Button type="button" onClick={() => void salvar()} disabled={busy}>
              {busy ? t.common.saving : t.common.save}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
