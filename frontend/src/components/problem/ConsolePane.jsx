import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const VERDICT_META = {
  Accepted: {
    color: "text-emerald-500 dark:text-emerald-400",
    Icon: CheckCircle2,
  },
  "Wrong Answer": {
    color: "text-rose-600 dark:text-rose-400",
    Icon: XCircle,
  },
  "Time Limit Exceeded": {
    color: "text-orange-600 dark:text-orange-400",
    Icon: AlertTriangle,
  },
  "Memory Limit Exceeded": {
    color: "text-orange-600 dark:text-orange-400",
    Icon: AlertTriangle,
  },
  "Compilation Error": {
    color: "text-yellow-600 dark:text-yellow-400",
    Icon: AlertTriangle,
  },
  "Runtime/Compilation error": {
    color: "text-rose-600 dark:text-rose-400",
    Icon: XCircle,
  },
  "System Error": {
    color: "text-zinc-500 dark:text-zinc-400",
    Icon: AlertTriangle,
  },
};

function formatLines(lines) {
  if (Array.isArray(lines)) return lines.join("\n");
  return String(lines ?? "");
}

export function ConsolePane({
  result,
  running,
  error,
  isCollapsed,
  onToggleCollapse,
}) {
  const verdictMeta = result
    ? VERDICT_META[result.verdict] || VERDICT_META["System Error"]
    : null;
  const VerdictIcon = verdictMeta?.Icon;

  const passedCases =
    result?.passed_cases ??
    (result?.verdict === "Accepted" ? result?.total_cases : 0);

  const failedCases = Array.isArray(result?.failed_cases)
    ? result.failed_cases
    : [];

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-card px-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Result
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onToggleCollapse}
          aria-label={
            isCollapsed ? "Expand result console" : "Collapse result console"
          }
        >
          {isCollapsed ? (
            <ChevronUp className="size-4" />
          ) : (
            <ChevronDown className="size-4" />
          )}
        </Button>
      </div>

      {!isCollapsed && (
        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          {running ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Skeleton className="size-5 rounded-full" />
                <span className="text-sm font-medium text-muted-foreground">
                  Judging...
                </span>
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-6 w-36" />
              </div>
              <Skeleton className="h-20 w-full rounded-lg" />
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300"
            >
              {error}
            </div>
          ) : !result ? (
            <p className="text-sm text-muted-foreground">
              Submit your code to see the verdict.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {VerdictIcon && (
                    <VerdictIcon
                      className={cn("size-6 shrink-0", verdictMeta.color)}
                      aria-hidden="true"
                    />
                  )}
                  <h3 className={cn("text-xl font-semibold", verdictMeta.color)}>
                    {result.verdict}
                  </h3>
                </div>

                {result.submission_id && (
                  <Link
                    to={`/submission/${result.submission_id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#6366f1] hover:text-[#818cf8] underline-offset-4 hover:underline"
                  >
                    View submission
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </Link>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {result.time_ms != null && (
                  <span className="rounded-md border border-border bg-elevated px-2.5 py-1 font-mono text-foreground">
                    Runtime {result.time_ms} ms
                  </span>
                )}
                {result.memory_mb != null && (
                  <span className="rounded-md border border-border bg-elevated px-2.5 py-1 font-mono text-foreground">
                    Memory {result.memory_mb} MB
                  </span>
                )}
                {result.total_cases != null && (
                  <span className="rounded-md border border-border bg-elevated px-2.5 py-1 font-mono text-foreground">
                    {passedCases} / {result.total_cases} cases passed
                  </span>
                )}
              </div>

              {result.verdict === "Accepted" && (
                <p className="text-sm text-muted-foreground">
                  Arena cleared. Nice work.
                </p>
              )}

              {(result.verdict === "Compilation Error" ||
                result.verdict === "Runtime/Compilation error") &&
                result.message && (
                  <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 font-mono text-xs leading-relaxed text-rose-600 dark:text-rose-300">
                    {result.message}
                  </pre>
                )}

              {result.verdict === "Wrong Answer" && failedCases.length > 0 && (
                <Tabs
                  key={result.submission_id || "wa-cases"}
                  defaultValue={String(failedCases[0].case)}
                  className="space-y-3"
                >
                  <TabsList className="h-8 bg-elevated">
                    {failedCases.map((fc) => (
                      <TabsTrigger
                        key={fc.case}
                        value={String(fc.case)}
                        className="px-2.5 text-xs"
                      >
                        Case {fc.case}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  {failedCases.map((fc) => (
                    <TabsContent
                      key={fc.case}
                      value={String(fc.case)}
                      className="space-y-3"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          Input
                        </span>
                        <pre className="overflow-x-auto rounded-lg border border-border bg-elevated p-2.5 font-mono text-xs text-foreground">
                          {formatLines(fc.input) || "(empty)"}
                        </pre>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          Expected
                        </span>
                        <pre className="overflow-x-auto rounded-lg border border-border bg-elevated p-2.5 font-mono text-xs text-foreground">
                          {formatLines(fc.expected) || "(empty)"}
                        </pre>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          Output
                        </span>
                        <pre className="overflow-x-auto rounded-lg border border-border bg-elevated p-2.5 font-mono text-xs text-foreground">
                          {formatLines(fc.got) || "(empty)"}
                        </pre>
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
