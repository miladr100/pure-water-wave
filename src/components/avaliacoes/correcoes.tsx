"use client";

import { Grading } from "@/components/admin/grading";
import { usePainelMessages } from "@/components/painel/use-painel";

// The written answers of the evaluations, on the academy's grading screen.
export function CorrecoesScreen() {
  const t = usePainelMessages();

  return (
    <Grading
      apiBase="/api/admin/avaliacoes/correcoes"
      studentHref={(id) => `/admin/pessoas/${id}`}
      copy={{ title: t.avaliacoes.corrections, description: t.avaliacoes.correctionsDescription, empty: t.avaliacoes.noCorrections, feedbackPlaceholder: t.avaliacoes.feedbackPlaceholder,
        edit: { change: t.avaliacoes.editReview, undo: t.avaliacoes.undoReview, cancel: t.avaliacoes.cancelEdit, showReviewed: t.avaliacoes.showReviewed, maxLength: 5000 },
      }}
    />
  );
}
