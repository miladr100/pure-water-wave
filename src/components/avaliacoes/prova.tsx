"use client";

import { ExamRunner } from "@/components/academy/exam-screen";
import { usePainelMessages } from "@/components/painel/use-painel";

// An evaluation on the exam screen the academy's activities use. `previa`
// is the test run of whoever writes or assigns it: graded, never stored.
export function AvaliacaoProva({ id, previa = false }: { id: string; previa?: boolean }) {
  const t = usePainelMessages();

  return (
    <ExamRunner
      apiPath={previa ? `/api/admin/avaliacoes/${id}/previa` : `/api/painel/avaliacoes/${id}`}
      backHref={previa ? `/admin/avaliacoes/${id}` : "/painel/avaliacoes"}
      backLabel={previa ? t.avaliacoes.backToEvaluation : t.avaliacoes.backToList}
      isTutor={previa}
      heading={(exam) => ({ back: t.areas.avaliacoes, eyebrow: "", title: exam.courseTitle })}
      copy={{
        introTitle: t.avaliacoes.introTitle,
        introBody: (data) =>
          data.exam.questions.some((question) => question.qtype !== "text" && question.qtype !== "reflection")
            ? data.singleAttempt
              ? t.avaliacoes.introOnce
              : t.avaliacoes.introRetake
            : `${t.avaliacoes.introWritten} ${data.singleAttempt ? t.avaliacoes.onceLine : t.avaliacoes.retakeLine}`,
        writtenOnly: t.avaliacoes.writtenOnly,
        notPassed: t.avaliacoes.minimumIs,
        failed: t.avaliacoes.notPassed,
        retry: t.avaliacoes.retry,
        previewNote: t.avaliacoes.previewNote,
        ungraded: t.avaliacoes.sentHeadline,
        changed: t.avaliacoes.changedWhileAnswering,
        leaveConfirm: t.avaliacoes.leaveConfirm,
        leaveWhenGone: !previa,
        // one sitting needs no telling apart
        sittingLine: (sitting) =>
          sitting.total < 2
            ? null
            : sitting.number === sitting.counting
              ? t.avaliacoes.sittingCounts(sitting.number, sitting.total)
              : t.avaliacoes.sittingOther(sitting.number, sitting.total, sitting.counting, sitting.countingPct),
        // above the panel's own bar at the bottom of a phone
        barClass: "bottom-[calc(3.75rem+env(safe-area-inset-bottom))] lg:bottom-0",
      }}
    />
  );
}
