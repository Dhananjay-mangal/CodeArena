import { AlertCircle, Clock, Cpu, Percent, RefreshCw } from "lucide-react";
import { DifficultyText } from "@/components/DifficultyText";
import { SolutionsTab } from "@/components/problem/SolutionsTab";
import { SubmissionsTab } from "@/components/problem/SubmissionsTab";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function formatAcceptance(accepted = 0, submissions = 0) {
  if (!submissions) return "0.0%";
  return `${((accepted / submissions) * 100).toFixed(1)}%`;
}

export function ProblemPane({
  problem,
  problemLoading,
  problemError,
  onRetryProblem,
  solutions,
  solutionsLoading,
  solutionsError,
  onRetrySolutions,
  submissions,
  submissionsLoading,
  submissionsError,
  onRetrySubmissions,
  activeTab,
  onTabChange,
}) {
  return (
    <div className="flex h-full flex-col bg-background">
      <Tabs
        value={activeTab}
        onValueChange={onTabChange}
        className="flex h-full flex-col gap-0"
      >
        <div className="shrink-0 border-b border-border bg-card px-4">
          <TabsList variant="line" className="h-11 bg-transparent p-0 gap-4">
            <TabsTrigger value="description" className="px-1">
              Description
            </TabsTrigger>
            <TabsTrigger value="solutions" className="px-1">
              Solutions
            </TabsTrigger>
            <TabsTrigger value="submissions" className="px-1">
              Submissions
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent
          value="description"
          className="flex-1 min-h-0 overflow-y-auto p-5"
        >
          {problemLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-7 w-2/3" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-24" />
              </div>
              <Separator />
              <div className="space-y-2.5">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ) : problemError ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <AlertCircle className="size-8 text-destructive" />
              <p className="text-sm text-foreground">{problemError}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRetryProblem}
              >
                <RefreshCw className="size-3.5" />
                Retry
              </Button>
            </div>
          ) : problem ? (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className="text-xl font-semibold text-foreground">
                    {problem.title}
                  </h1>
                  <DifficultyText difficulty={problem.difficulty} />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2.5 py-1 font-mono text-muted-foreground">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {problem.time_limit}s
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2.5 py-1 font-mono text-muted-foreground">
                    <Cpu className="size-3.5" aria-hidden="true" />
                    {problem.memory_limit} MB
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2.5 py-1 font-mono text-muted-foreground">
                    <Percent className="size-3.5" aria-hidden="true" />
                    {formatAcceptance(problem.accepted, problem.submissions)}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="whitespace-pre-wrap text-sm leading-7 text-foreground/95">
                {problem.problem}
              </div>

              <Separator />

              <div className="flex flex-wrap items-center gap-6 text-xs text-muted-foreground">
                <div>
                  <span>Accepted: </span>
                  <span className="font-mono font-semibold text-foreground">
                    {problem.accepted ?? 0}
                  </span>
                </div>
                <div>
                  <span>Submissions: </span>
                  <span className="font-mono font-semibold text-foreground">
                    {problem.submissions ?? 0}
                  </span>
                </div>
              </div>
            </div>
          ) : null}
        </TabsContent>

        <TabsContent
          value="solutions"
          className="flex-1 min-h-0 overflow-y-auto p-5"
        >
          <SolutionsTab
            solutions={solutions}
            loading={solutionsLoading}
            error={solutionsError}
            onRetry={onRetrySolutions}
          />
        </TabsContent>

        <TabsContent
          value="submissions"
          className="flex-1 min-h-0 overflow-y-auto p-5"
        >
          <SubmissionsTab
            submissions={submissions}
            loading={submissionsLoading}
            error={submissionsError}
            onRetry={onRetrySubmissions}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
