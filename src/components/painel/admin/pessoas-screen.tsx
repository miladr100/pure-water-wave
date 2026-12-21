"use client";

import { Eye, EyeOff, Search, Shield, ShieldOff, UserCheck, UserMinus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Chip } from "@/components/academy/chip";
import { UserAvatar } from "@/components/academy/user-avatar";
import { fmtDate } from "@/components/academy/format";
import { useLocale } from "@/components/academy/locale-provider";
import { describeError, useApi } from "@/components/academy/use-api";
import { NewAccountDialog } from "@/components/admin/new-account-dialog";
import { Card, Failed, LoadingBlock } from "@/components/painel/bits";
import { PainelHeading } from "@/components/painel/painel-shell";
import { refreshEu, usePainelEu, usePainelMessages } from "@/components/painel/use-painel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/academy/api-client";
import { HJ_PROGRAMAS, type PessoaRow, type ProgramaCatalogo } from "@/lib/hj/types";

const selectClass =
  "h-10 rounded-full border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

type Papel = "membro" | "educador" | "administrador";

// People and their roles in the panel. Members and educators are listed
// for every educator; granting and removing roles is the administrator's.
export function PessoasScreen({ papel }: { papel: Papel }) {
  const t = usePainelMessages();
  const { t: ta, language } = useLocale();
  const eu = usePainelEu();
  const params = useSearchParams();
  const [busca, setBusca] = useState("");
  // the home's program cards land here already filtered
  const [programa, setPrograma] = useState(params.get("programa") ?? "");
  const [turma, setTurma] = useState("");
  const query = new URLSearchParams({ papel, ...(busca ? { busca } : {}), ...(programa ? { programa } : {}), ...(turma ? { turma } : {}) });
  const list = useApi<{ pessoas: PessoaRow[] }>(`/api/admin/hj/pessoas?${query.toString()}`);
  const catalogo = useApi<{ programas: ProgramaCatalogo[] }>("/api/admin/hj/programas");
  const turmas = catalogo.data?.programas.find((item) => item.sigla === programa)?.turmas ?? [];
  const [busy, setBusy] = useState<string | null>(null);
  const isAdmin = Boolean(eu?.papeis.administrador);

  async function setRole(row: PessoaRow, body: { educador?: boolean; administrador?: boolean; verTodos?: boolean }) {
    setBusy(row.id);
    try {
      const reply = await api<{ equipesLiberadas: number }>(`/api/admin/hj/pessoas/${row.id}/papeis`, { method: "POST", body });
      toast.success(reply.equipesLiberadas > 0 ? `${t.admin.rolesSaved} · ${t.admin.teamsReleased(reply.equipesLiberadas)}` : t.admin.rolesSaved);
      list.reload();
      void refreshEu();
    } catch (error) {
      toast.error(describeError(error, ta));
    } finally {
      setBusy(null);
    }
  }

  const title = papel === "membro" ? t.admin.membersTab : papel === "educador" ? t.admin.educatorsTab : t.admin.adminsTab;
  const kind = papel === "membro" ? "hjteam" : "educador";

  return (
    <div className="space-y-6">
      <PainelHeading
        eyebrow={t.admin.peopleTitle}
        title={title}
        description={list.data ? `${list.data.pessoas.length} ${papel === "membro" ? t.admin.members : ""}`.trim() : undefined}
        actions={
          <>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={busca} onChange={(event) => setBusca(event.target.value)} placeholder={t.common.search} className="h-10 rounded-full pl-9" aria-label={t.common.search} />
            </div>
            {papel === "membro" ? (
              <>
                <select
                  className={selectClass}
                  value={programa}
                  onChange={(event) => {
                    setPrograma(event.target.value);
                    setTurma("");
                  }}
                  aria-label={t.pessoa.program}
                >
                  <option value="">{t.pessoa.allPrograms}</option>
                  {HJ_PROGRAMAS.map((sigla) => (
                    <option key={sigla} value={sigla}>
                      {catalogo.data?.programas.find((item) => item.sigla === sigla)?.nome ?? sigla}
                    </option>
                  ))}
                </select>
                {programa && turmas.length > 0 ? (
                  <select className={selectClass} value={turma} onChange={(event) => setTurma(event.target.value)} aria-label={t.pessoa.cohort}>
                    <option value="">{t.pessoa.allCohorts}</option>
                    {turmas.map((item) => (
                      <option key={item.nome} value={item.nome}>
                        {item.nome}
                      </option>
                    ))}
                  </select>
                ) : null}
              </>
            ) : null}
            {papel !== "administrador" ? (
              <NewAccountDialog
                kind={kind}
                trigger={<Button className="rounded-full">{papel === "membro" ? t.admin.newMember : t.admin.newEducator}</Button>}
                onCreated={() => list.reload()}
              />
            ) : null}
            {papel === "membro" ? (
              <Button asChild variant="outline" className="rounded-full">
                <Link href="/admin/contas/importar">{t.admin.importCsv}</Link>
              </Button>
            ) : null}
          </>
        }
      />

      {list.error ? (
        <Failed error={list.error} onRetry={list.reload} />
      ) : list.loading || !list.data ? (
        <LoadingBlock />
      ) : (
        <Card className="p-0 sm:p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-semibold">{t.testemunho.name}</th>
                  {papel === "membro" ? <th className="px-4 py-3 font-semibold">{t.pessoa.program}</th> : null}
                  <th className="px-4 py-3 font-semibold">{t.admin.team}</th>
                  <th className="px-4 py-3 font-semibold">Papéis</th>
                  <th className="px-4 py-3 font-semibold">Último acesso</th>
                  {isAdmin ? <th className="px-4 py-3" /> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {list.data.pessoas.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">
                      <Link href={`/admin/pessoas/${row.id}`} className="flex items-center gap-3 hover:text-primary">
                        <UserAvatar fullName={row.nome} photoUrl={row.fotoUrl} className="h-10 w-10" textClassName="text-sm" />
                        <span className="min-w-0">
                          <span className="block font-medium">
                            {row.nome}
                            {row.idade !== null ? <span className="font-normal text-muted-foreground"> · {t.pessoa.age(row.idade)}</span> : null}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">{row.resumo || row.email}</span>
                        </span>
                      </Link>
                    </td>
                    {papel === "membro" ? (
                      <td className="px-4 py-3 text-muted-foreground">
                        {row.programa ? (
                          <>
                            <Chip tone="primary">{row.programa}</Chip>
                            {row.turma ? <span className="ml-2 text-xs">{row.turma}</span> : null}
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                    ) : null}
                    <td className="px-4 py-3 text-muted-foreground">{row.equipe ? `${row.equipe.nome}` : "—"}</td>
                    <td className="px-4 py-3">
                      <span className="flex flex-wrap gap-1">
                        {row.papeis.capitao ? <Chip tone="primary">Capitã(o)</Chip> : null}
                        {row.papeis.educador ? <Chip tone="mint">Educador(a)</Chip> : null}
                        {row.papeis.administrador ? <Chip tone="coral">Administrador(a)</Chip> : null}
                        {row.papeis.educador && !row.papeis.administrador && row.verTodos ? <Chip tone="muted">{t.admin.seesEveryone}</Chip> : null}
                        {!row.papeis.capitao && !row.papeis.educador ? <Chip tone="muted">Membro</Chip> : null}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{row.ultimoAcesso ? fmtDate(row.ultimoAcesso, language) : "—"}</td>
                    {isAdmin ? (
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-1">
                          {row.papeis.educador ? (
                            <Button type="button" size="sm" variant="ghost" className="rounded-full" disabled={busy === row.id || row.id === eu?.id} onClick={() => void setRole(row, { educador: false, administrador: false })}>
                              <UserMinus className="h-4 w-4" />
                              {t.admin.removeEducator}
                            </Button>
                          ) : (
                            <Button type="button" size="sm" variant="outline" className="rounded-full" disabled={busy === row.id} onClick={() => void setRole(row, { educador: true })}>
                              <UserCheck className="h-4 w-4" />
                              {t.admin.makeEducator}
                            </Button>
                          )}
                          {row.papeis.educador && !row.papeis.administrador ? (
                            <Button type="button" size="sm" variant="ghost" className="rounded-full" disabled={busy === row.id} onClick={() => void setRole(row, { verTodos: !row.verTodos })}>
                              {row.verTodos ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              {row.verTodos ? t.admin.seeOwnMembers : t.admin.seeAllMembers}
                            </Button>
                          ) : null}
                          {row.papeis.educador ? (
                            row.papeis.administrador ? (
                              <Button type="button" size="sm" variant="ghost" className="rounded-full" disabled={busy === row.id || row.id === eu?.id} onClick={() => void setRole(row, { administrador: false })}>
                                <ShieldOff className="h-4 w-4" />
                                {t.admin.removeAdmin}
                              </Button>
                            ) : (
                              <Button type="button" size="sm" variant="outline" className="rounded-full" disabled={busy === row.id} onClick={() => void setRole(row, { administrador: true })}>
                                <Shield className="h-4 w-4" />
                                {t.admin.makeAdmin}
                              </Button>
                            )
                          ) : null}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
