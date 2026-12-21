"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageHeading } from "@/components/admin/admin-shell";
import { toastError, useDateFormat } from "@/components/admin/helpers";
import { useLocale } from "@/components/academy/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/academy/api-client";
import type { AdminGradingRow } from "@/lib/academy/types";

type Review = AdminGradingRow["reviews"][number];

function ReviewRow({
  apiBase,
  attemptId,
  review,
  placeholder,
  edit,
  onReviewed,
}: {
  apiBase: string;
  placeholder?: string;
  // where a review can be changed or undone after it was marked
  edit?: { change: string; undo: string; cancel: string; maxLength: number };
  attemptId: string;
  review: Review;
  onReviewed: (questionId: string, feedback: string, reviewed: boolean) => void;
}) {
  const { t } = useLocale();
  const [feedback, setFeedback] = useState(review.feedback);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  async function save(reviewed: boolean) {
    setBusy(true);
    try {
      await api(`${apiBase}/${attemptId}`, {
        method: "PATCH",
        body: { questionId: review.questionId, feedback, reviewed },
      });
      onReviewed(review.questionId, feedback, reviewed);
      setEditing(false);
      toast.success(t.admin.saved);
    } catch (error) {
      toastError(error, t.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="font-medium">{review.questionText}</p>
        <div className="flex gap-2">
          {review.reflection ? <Badge variant="outline">{t.admin.reflectionTag}</Badge> : null}
          {review.reviewed ? <Badge variant="secondary">{t.exam.reviewed}</Badge> : null}
        </div>
      </div>
      <p className="whitespace-pre-line break-words rounded-lg bg-secondary/60 p-3 text-sm [overflow-wrap:anywhere]">{review.answer}</p>
      {review.reviewed && !editing ? (
        <>
          {review.feedback ? (
            <p className="whitespace-pre-line break-words text-sm text-muted-foreground [overflow-wrap:anywhere]">{review.feedback}</p>
          ) : null}
          {edit ? (
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" size="sm" variant="ghost" className="rounded-full" disabled={busy} onClick={() => void save(false)}>
                {edit.undo}
              </Button>
              <Button type="button" size="sm" variant="outline" className="rounded-full" disabled={busy} onClick={() => setEditing(true)}>
                {edit.change}
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <>
          <Textarea
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
            placeholder={placeholder ?? t.admin.feedbackPlaceholder}
            rows={3}
            disabled={busy}
            maxLength={edit?.maxLength}
          />
          <div className="flex flex-wrap items-center justify-end gap-2">
            {edit && feedback.length > edit.maxLength * 0.9 ? (
              <span className="mr-auto text-xs tabular-nums text-muted-foreground">
                {feedback.length}/{edit.maxLength}
              </span>
            ) : null}
            {editing && edit ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="rounded-full"
                disabled={busy}
                onClick={() => {
                  setFeedback(review.feedback);
                  setEditing(false);
                }}
              >
                {edit.cancel}
              </Button>
            ) : null}
            <Button type="button" size="sm" className="rounded-full" disabled={busy} onClick={() => void save(true)}>
              {busy ? t.common.saving : t.admin.markReviewed}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

// The inbox of written answers. The academy's activities and the panel's
// evaluations each have their own, drawn by this one screen.
export function Grading({
  apiBase = "/api/admin/correcoes",
  studentHref = (id: string) => `/admin/alunos/${id}`,
  copy,
}: {
  apiBase?: string;
  studentHref?: (id: string) => string;
  copy?: {
    title: string;
    description: string;
    empty: string;
    feedbackPlaceholder?: string;
    // the evaluations let a review be changed, and list the ones already read
    edit?: { change: string; undo: string; cancel: string; showReviewed: string; maxLength: number };
  };
}) {
  const { t } = useLocale();
  const formatDate = useDateFormat();
  const [rows, setRows] = useState<AdminGradingRow[] | null>(null);
  const [all, setAll] = useState(false);

  useEffect(() => {
    api<{ rows: AdminGradingRow[] }>(all ? `${apiBase}?todas=1` : apiBase)
      .then((data) => setRows(data.rows))
      .catch((error) => toastError(error, t.common.error));
  }, [t, apiBase, all]);

  // Reviewed rows stay on screen until the page reloads, so the tutor can
  // still see what they just wrote; an attempt leaves only once it's fully done.
  function handleReviewed(attemptId: string, questionId: string, feedback: string, reviewed: boolean) {
    setRows((current) =>
      current
        ? current.map((row) =>
            row.attemptId === attemptId
              ? {
                  ...row,
                  reviews: row.reviews.map((review) =>
                    review.questionId === questionId
                      ? { ...review, reviewed, feedback, gradedAt: new Date().toISOString() }
                      : review,
                  ),
                }
              : row,
          )
        : current,
    );
  }

  return (
    <>
      <PageHeading title={copy?.title ?? t.admin.gradingHeading} description={copy?.description ?? t.admin.gradingDescription} />

      {copy?.edit ? (
        <label className="mb-5 flex w-fit cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" className="h-4 w-4 accent-primary" checked={all} onChange={(event) => setAll(event.target.checked)} />
          {copy.edit.showReviewed}
        </label>
      ) : null}

      {!rows ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={index} className="h-56 rounded-xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{copy?.empty ?? t.admin.noGrading}</p>
      ) : (
        <div className="space-y-6">
          {rows.map((row) => (
            <Card key={row.attemptId} className="border-border/60 shadow-card">
              <CardHeader>
                <CardTitle className="flex flex-wrap items-baseline justify-between gap-2 font-display text-lg">
                  <Link href={studentHref(row.studentId)} className="hover:underline">
                    {row.studentName}
                  </Link>
                  <span className="text-sm font-normal text-muted-foreground">
                    {[row.courseTitle, row.examLabel, formatDate(row.submittedAt)].filter(Boolean).join(" · ")}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {row.reviews.map((review, index) => (
                  <div key={review.questionId}>
                    {index > 0 ? <Separator className="mb-5" /> : null}
                    <ReviewRow
                      apiBase={apiBase}
                      attemptId={row.attemptId}
                      review={review}
                      placeholder={copy?.feedbackPlaceholder}
                      edit={copy?.edit}
                      onReviewed={(questionId, feedback, reviewed) => handleReviewed(row.attemptId, questionId, feedback, reviewed)}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
