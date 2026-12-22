import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Cpu,
  HardDrive,
  RefreshCw,
  ShieldAlert,
  Terminal,
} from "lucide-react";
import { toast } from "sonner";
import { DifficultyText } from "@/components/DifficultyText";
import { Layout } from "@/components/Layout";
import { VerdictBadge } from "@/components/VerdictBadge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTheme } from "@/context/ThemeContext";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useSubmissionDetails } from "@/hooks/useSubmissionDetails";
import { formatRelativeTime } from "@/lib/formatTime";
import { LANGUAGE_LABELS } from "@/lib/languages";

function formatLines(lines) {
  if (Array.isArray(lines)) return lines.join("\n");
  return String(lines ?? "");
}

export default function Submission() {
  const { id } = useParams();
  const { theme } = useTheme();
  const { submission, loading, error, statusCode, refetch } =
    useSubmissionDetails(id);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(submission?.code || "");
      setCopied(true);
      toast.success("Code copied");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Failed to copy code");
    }
  };

  const problemObj =
    submission?.problemId && typeof submission.problemId === "object"
      ? submission.problemId
      : null;

  usePageTitle(
    problemObj?.title ? `Submission - ${problemObj.title}` : "Submission"
  );

  const lineCount = (submission?.code || "").split("\n").length;
  const editorHeight = Math.min(520, Math.max(220, lineCount * 22 + 24));

  return (
    <Layout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <Link
            to={problemObj?._id ? `/problem/${problemObj._id}` : "/"}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            {problemObj?._id ? "Back to problem" : "Back to Arena"}
          </Link>
        </div>

        {loading ? (
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6 space-y-4">
              <Skeleton className="h-7 w-64" />
              <div className="flex gap-3">
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-6 w-24" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
            <Skeleton className="h-72 rounded-xl" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-14 text-center">
            {statusCode === 403 ? (
              <ShieldAlert className="size-10 text-amber-500" />
            ) : (
              <AlertCircle className="size-10 text-destructive" />
            )}

            <div className="space-y-1">
              <h1 className="text-lg font-semibold text-foreground">
                {statusCode === 403
                  ? "Access denied"
                  : statusCode === 404
                    ? "Submission not found"
                    : "Unable to load submission"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {statusCode === 403
                  ? error || "You do not have permission to view this submission."
                  : statusCode === 404
                    ? error || "This submission does not exist or was removed."
                    : error}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {statusCode !== 403 && statusCode !== 404 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={refetch}
                >
                  <RefreshCw className="size-3.5" />
                  Retry
                </Button>
              )}
              <Button asChild size="sm" className="bg-[#6366f1] hover:bg-[#818cf8] text-white">
                <Link to="/">Back to Arena</Link>
              </Button>
            </div>
          </div>
        ) : submission ? (
          <>
            {/* Header Card */}
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    {problemObj?._id ? (
                      <Link
                        to={`/problem/${problemObj._id}`}
                        className="text-xl font-semibold text-foreground transition-colors hover:text-[#6366f1]"
                      >
                        {problemObj.title || "Untitled problem"}
                      </Link>
                    ) : (
                      <h1 className="text-xl font-semibold text-foreground">
                        Submission
                      </h1>
                    )}
                    {problemObj?.difficulty && (
                      <DifficultyText difficulty={problemObj.difficulty} />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
                    <VerdictBadge verdict={submission.state} />
                    {submission.language && (
                      <Badge variant="secondary" className="font-mono">
                        {LANGUAGE_LABELS[submission.language] ||
                          submission.language}
                      </Badge>
                    )}
                    <span>
                      Submitted {formatRelativeTime(submission.createdAt)}
                      {submission.createdAt
                        ? ` (${new Date(submission.createdAt).toLocaleString()})`
                        : ""}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="size-3.5" aria-hidden="true" />
                  Wall Time
                </div>
                <p className="mt-1.5 font-mono text-lg font-semibold text-foreground">
                  {submission.fexec_time_wall != null
                    ? `${submission.fexec_time_wall} ms`
                    : "—"}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Cpu className="size-3.5" aria-hidden="true" />
                  CPU Time
                </div>
                <p className="mt-1.5 font-mono text-lg font-semibold text-foreground">
                  {submission.fexec_time_cpu != null
                    ? `${submission.fexec_time_cpu} ms`
                    : "—"}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <HardDrive className="size-3.5" aria-hidden="true" />
                  Memory
                </div>
                <p className="mt-1.5 font-mono text-lg font-semibold text-foreground">
                  {submission.memory != null
                    ? `${Number(submission.memory).toFixed(1)} MB`
                    : "—"}
                </p>
              </div>
            </div>

            {/* Collapsible stderr block */}
            {submission.stderr && (
              <Accordion
                type="single"
                collapsible
                defaultValue="stderr"
                className="rounded-xl border border-rose-500/30 bg-card px-5"
              >
                <AccordionItem value="stderr" className="border-b-0">
                  <AccordionTrigger className="hover:no-underline py-3.5">
                    <span className="inline-flex items-center gap-2 text-sm font-medium text-rose-600 dark:text-rose-400">
                      <Terminal className="size-4" aria-hidden="true" />
                      Compiler / Runtime Output (stderr)
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 font-mono text-xs leading-relaxed text-rose-600 dark:text-rose-300">
                      {submission.stderr}
                    </pre>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}

            {/* Failed Cases Section */}
            {Array.isArray(submission.failed_cases) &&
              submission.failed_cases.length > 0 && (
                <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-semibold text-foreground">
                    Failed Test Cases ({submission.failed_cases.length})
                  </h2>

                  <div className="space-y-4">
                    {submission.failed_cases.map((fc, idx) => (
                      <div
                        key={fc.case ?? idx}
                        className="rounded-lg border border-border bg-background p-4 space-y-3"
                      >
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Case {fc.case ?? idx + 1}
                        </p>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                          <div className="space-y-1">
                            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                              Input
                            </span>
                            <pre className="max-h-40 overflow-auto rounded-lg border border-border bg-elevated p-2.5 font-mono text-xs text-foreground">
                              {formatLines(fc.input) || "(empty)"}
                            </pre>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                              Expected
                            </span>
                            <pre className="max-h-40 overflow-auto rounded-lg border border-border bg-elevated p-2.5 font-mono text-xs text-foreground">
                              {formatLines(fc.expected) || "(empty)"}
                            </pre>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                              Got
                            </span>
                            <pre className="max-h-40 overflow-auto rounded-lg border border-border bg-elevated p-2.5 font-mono text-xs text-foreground">
                              {formatLines(fc.got) || "(empty)"}
                            </pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* Read-only Monaco Editor */}
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-foreground">
                    Submitted Code
                  </h2>
                  {submission.language && (
                    <Badge variant="secondary" className="font-mono text-xs">
                      {LANGUAGE_LABELS[submission.language] ||
                        submission.language}
                    </Badge>
                  )}
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="h-8 gap-1.5 text-xs"
                >
                  {copied ? (
                    <>
                      <Check className="size-3.5 text-[#34d399]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      Copy
                    </>
                  )}
                </Button>
              </div>

              <div style={{ height: editorHeight }}>
                <Editor
                  height="100%"
                  language={submission.language || "cpp"}
                  value={submission.code || ""}
                  theme={theme === "dark" ? "vs-dark" : "vs"}
                  options={{
                    readOnly: true,
                    domReadOnly: true,
                    fontFamily:
                      "'JetBrains Mono Variable', 'JetBrains Mono', monospace",
                    fontSize: 14,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 4,
                    padding: { top: 12, bottom: 12 },
                  }}
                />
              </div>
            </div>
          </>
        ) : null}
      </div>
    </Layout>
  );
}
