import { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  ExternalLink,
  Loader2,
  Mail,
  RefreshCw,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { DifficultyText } from "@/components/DifficultyText";
import { Layout } from "@/components/Layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { usePageTitle } from "@/hooks/usePageTitle";
import { usePendingProblems } from "@/hooks/usePendingProblems";
import { useReviewProblem } from "@/hooks/useReviewProblem";
import { formatRelativeTime } from "@/lib/formatTime";

export default function ReviewProblems() {
  usePageTitle("Review Queue");
  const { problems, setProblems, loading, error, refetch } =
    usePendingProblems();
  const { reviewProblem } = useReviewProblem();

  const [processingId, setProcessingId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  const handleAccept = async (problem) => {
    setProcessingId(problem._id);
    try {
      await reviewProblem({ problemId: problem._id, decision: "accepted" });
      setProblems((prev) => prev.filter((p) => p._id !== problem._id));
      toast.success(`Accepted "${problem.title}"`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;

    const target = rejectTarget;
    setProcessingId(target._id);
    try {
      await reviewProblem({ problemId: target._id, decision: "rejected" });
      setProblems((prev) => prev.filter((p) => p._id !== target._id));
      toast.success(`Rejected and removed "${target.title}"`);
      setRejectTarget(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">
            Review Queue
          </h1>
          {!loading && !error && (
            <Badge variant="secondary" className="font-mono text-xs">
              {problems.length}
            </Badge>
          )}
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-card p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <Skeleton className="h-6 w-56" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <div className="flex gap-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-44" />
                </div>
                <Skeleton className="h-10 w-full rounded-lg" />
                <div className="flex justify-end gap-2">
                  <Skeleton className="h-9 w-24" />
                  <Skeleton className="h-9 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-6 py-14 text-center">
            <AlertCircle className="size-8 text-destructive" />
            <p className="text-sm text-foreground">{error}</p>
            <Button type="button" variant="outline" size="sm" onClick={refetch}>
              <RefreshCw className="size-3.5" />
              Retry
            </Button>
          </div>
        ) : problems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-16 text-center">
            <CheckCircle2 className="size-9 text-[#34d399]" />
            <p className="text-sm font-medium text-foreground">
              Queue is clear. No pending challenges.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {problems.map((problem) => {
              const isBusy = processingId === problem._id;
              return (
                <article
                  key={problem._id}
                  className="rounded-xl border border-border bg-card p-6 space-y-4"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-semibold text-foreground">
                          {problem.title}
                        </h2>
                        <DifficultyText difficulty={problem.difficulty} />
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <User className="size-3.5" aria-hidden="true" />@
                          {problem.submitter?.username || "unknown"}
                        </span>
                        {problem.submitter?.email && (
                          <span className="inline-flex items-center gap-1.5">
                            <Mail className="size-3.5" aria-hidden="true" />
                            {problem.submitter.email}
                          </span>
                        )}
                        <span>
                          Submitted {formatRelativeTime(problem.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-md border border-border bg-elevated px-2.5 py-1 font-mono text-muted-foreground">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {problem.time_limit}s
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-border bg-elevated px-2.5 py-1 font-mono text-muted-foreground">
                        <Cpu className="size-3.5" aria-hidden="true" />
                        {problem.memory_limit} MB
                      </span>
                    </div>
                  </div>

                  <Accordion
                    type="single"
                    collapsible
                    className="rounded-lg border border-border bg-background px-4"
                  >
                    <AccordionItem value="statement" className="border-b-0">
                      <AccordionTrigger className="py-3 text-xs font-medium text-muted-foreground hover:text-foreground hover:no-underline">
                        Problem statement
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/95">
                          {problem.problem}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>

                  <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button asChild type="button" variant="outline" size="sm">
                        <a
                          href={problem.testcases}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Test cases
                          <ExternalLink className="size-3.5" />
                        </a>
                      </Button>

                      <Button asChild type="button" variant="outline" size="sm">
                        <a
                          href={problem.expected}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Expected output
                          <ExternalLink className="size-3.5" />
                        </a>
                      </Button>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => setRejectTarget(problem)}
                        className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <X className="size-4" />
                        Reject
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => handleAccept(problem)}
                        className="bg-[#6366f1] hover:bg-[#818cf8] text-white"
                      >
                        {isBusy ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Check className="size-4" />
                            Accept
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Reject Confirmation Dialog */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !processingId) setRejectTarget(null);
        }}
      >
        <DialogContent className="bg-card border-border sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject challenge?</DialogTitle>
            <DialogDescription>
              This will permanently reject and delete{" "}
              <span className="font-medium text-foreground">
                {rejectTarget?.title}
              </span>
              . This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={Boolean(processingId)}
              onClick={() => setRejectTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={Boolean(processingId)}
              onClick={handleConfirmReject}
            >
              {processingId ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Rejecting...
                </>
              ) : (
                "Reject challenge"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
