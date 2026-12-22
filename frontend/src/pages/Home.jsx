import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { DifficultyText } from "@/components/DifficultyText";
import { Layout } from "@/components/Layout";
import { ProgressRing } from "@/components/ProgressRing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFetchProblems } from "@/hooks/useFetchProblems";
import { useMyHistory } from "@/hooks/useMyHistory";
import { useSearchProblems } from "@/hooks/useSearchProblems";
import { useSortProblems } from "@/hooks/useSortProblems";
import { formatRelativeTime } from "@/lib/formatTime";
import { cn } from "@/lib/utils";

const DIFFICULTY_FILTERS = ["All", "Easy", "Medium", "Hard"];

const DIFFICULTY_BARS = [
  { key: "Easy", label: "Easy", color: "#34d399" },
  { key: "Medium", label: "Medium", color: "#fbbf24" },
  { key: "Hard", label: "Hard", color: "#fb7185" },
];

const VERDICT_DOT_COLORS = {
  Accepted: "bg-emerald-500",
  "Wrong Answer": "bg-rose-500",
  "Time Limit Exceeded": "bg-orange-500",
  "Memory Limit Exceeded": "bg-orange-500",
  "Compilation Error": "bg-yellow-500",
  "Runtime/Compilation error": "bg-rose-500",
  "System Error": "bg-zinc-500",
};

function formatAcceptance(accepted = 0, submissions = 0) {
  if (!submissions) return "0.0%";
  return `${((accepted / submissions) * 100).toFixed(1)}%`;
}

export default function Home() {
  const {
    problems: allProblems,
    loading: fetchLoading,
    error: fetchError,
    refetch: refetchProblems,
  } = useFetchProblems();
  const { searchProblems, loading: searchLoading } = useSearchProblems();
  const { sortProblems, loading: sortLoading } = useSortProblems();
  const {
    history,
    loading: historyLoading,
    refetch: refetchHistory,
  } = useMyHistory();

  const [overrideProblems, setOverrideProblems] = useState(null);
  const [listError, setListError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [sortBasis, setSortBasis] = useState("default");
  const [sortOrder, setSortOrder] = useState("asc");

  const didMountSearchRef = useRef(false);
  const skipNextSearchRef = useRef(false);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    if (!didMountSearchRef.current) {
      didMountSearchRef.current = true;
      return;
    }

    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      return;
    }

    const timer = setTimeout(async () => {
      const seq = ++requestSeqRef.current;
      const trimmed = searchInput.trim();
      setListError("");

      if (!trimmed) {
        setSortBasis("default");
        setOverrideProblems(null);
        await refetchProblems();
        return;
      }

      try {
        setSortBasis("default");
        const results = await searchProblems(trimmed);
        if (seq === requestSeqRef.current) {
          setOverrideProblems(results);
        }
      } catch (err) {
        if (seq === requestSeqRef.current) {
          setListError(err.message);
          toast.error(err.message);
        }
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, searchProblems, refetchProblems]);

  const handleSortBasisChange = async (nextBasis) => {
    setSortBasis(nextBasis);
    setListError("");
    if (searchInput) {
      skipNextSearchRef.current = true;
      setSearchInput("");
    }
    const seq = ++requestSeqRef.current;

    if (nextBasis === "default") {
      setOverrideProblems(null);
      await refetchProblems();
      return;
    }

    try {
      const results = await sortProblems(nextBasis, sortOrder);
      if (seq === requestSeqRef.current) {
        setOverrideProblems(results);
      }
    } catch (err) {
      if (seq === requestSeqRef.current) {
        setListError(err.message);
        toast.error(err.message);
      }
    }
  };

  const handleOrderToggle = async () => {
    const nextOrder = sortOrder === "asc" ? "desc" : "asc";
    setSortOrder(nextOrder);

    if (sortBasis === "default") return;

    setListError("");
    const seq = ++requestSeqRef.current;
    try {
      const results = await sortProblems(sortBasis, nextOrder);
      if (seq === requestSeqRef.current) {
        setOverrideProblems(results);
      }
    } catch (err) {
      if (seq === requestSeqRef.current) {
        setListError(err.message);
        toast.error(err.message);
      }
    }
  };

  const handleRetry = async () => {
    setListError("");
    const trimmed = searchInput.trim();
    if (trimmed) {
      try {
        const results = await searchProblems(trimmed);
        setOverrideProblems(results);
      } catch (err) {
        setListError(err.message);
        toast.error(err.message);
      }
    } else if (sortBasis !== "default") {
      try {
        const results = await sortProblems(sortBasis, sortOrder);
        setOverrideProblems(results);
      } catch (err) {
        setListError(err.message);
        toast.error(err.message);
      }
    } else {
      setOverrideProblems(null);
      await refetchProblems();
    }
    refetchHistory();
  };

  const clearFilters = async () => {
    if (searchInput) {
      skipNextSearchRef.current = true;
      setSearchInput("");
    }
    setDifficultyFilter("All");
    setSortBasis("default");
    setListError("");
    setOverrideProblems(null);
    await refetchProblems();
  };

  const solvedIds = useMemo(() => {
    const ids = new Set();
    for (const item of history) {
      if (item?.state === "Accepted" && item?.problemId?._id) {
        ids.add(item.problemId._id);
      }
    }
    return ids;
  }, [history]);

  const progressStats = useMemo(() => {
    const counts = {
      Easy: { solved: 0, total: 0 },
      Medium: { solved: 0, total: 0 },
      Hard: { solved: 0, total: 0 },
    };

    for (const prob of allProblems) {
      const bucket = counts[prob.difficulty];
      if (!bucket) continue;
      bucket.total += 1;
      if (solvedIds.has(prob._id)) {
        bucket.solved += 1;
      }
    }

    const total = allProblems.length;
    const solved =
      counts.Easy.solved + counts.Medium.solved + counts.Hard.solved;

    return { total, solved, counts };
  }, [allProblems, solvedIds]);

  const baseProblems = overrideProblems ?? allProblems;
  const filteredProblems = useMemo(() => {
    if (difficultyFilter === "All") return baseProblems;
    return baseProblems.filter((p) => p.difficulty === difficultyFilter);
  }, [baseProblems, difficultyFilter]);

  const recentSubmissions = useMemo(() => history.slice(0, 5), [history]);

  const isLoading = fetchLoading || searchLoading || sortLoading;
  const activeError = listError || (overrideProblems === null ? fetchError : "");

  return (
    <Layout>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] items-start">
        {/* Main Column */}
        <section className="space-y-4 min-w-0">
          {/* Compact progress summary under lg */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3 lg:hidden">
            <div className="flex items-center gap-3">
              <ProgressRing
                solved={progressStats.solved}
                total={progressStats.total}
                size={52}
                strokeWidth={5}
                labelClassName="text-xs"
              />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Your progress
                </p>
                <p className="text-xs text-muted-foreground">
                  {progressStats.solved} of {progressStats.total} solved
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono">
              {DIFFICULTY_BARS.map(({ key, color }) => (
                <div key={key} className="text-right">
                  <span style={{ color }} className="block font-sans font-medium">
                    {key}
                  </span>
                  <span className="text-muted-foreground">
                    {progressStats.counts[key].solved}/
                    {progressStats.counts[key].total}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Toolbar Row */}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search problems..."
                aria-label="Search problems"
                className="pl-9 pr-8 bg-card"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="flex items-center gap-1 rounded-lg border border-border bg-card p-1"
                role="group"
                aria-label="Filter by difficulty"
              >
                {DIFFICULTY_FILTERS.map((diff) => {
                  const active = difficultyFilter === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficultyFilter(diff)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                        active
                          ? "bg-[#6366f1] text-white"
                          : "text-muted-foreground hover:text-foreground hover:bg-elevated"
                      )}
                    >
                      {diff}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <Select value={sortBasis} onValueChange={handleSortBasisChange}>
                  <SelectTrigger
                    aria-label="Sort problems"
                    className="w-[136px] bg-card"
                  >
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="difficulty">Difficulty</SelectItem>
                    <SelectItem value="acceptance">Acceptance</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleOrderToggle}
                  aria-label={`Sort order: ${sortOrder}`}
                  className="h-9 bg-card px-2.5 font-mono text-xs uppercase"
                >
                  {sortOrder === "asc" ? (
                    <ArrowUp className="size-3.5" />
                  ) : (
                    <ArrowDown className="size-3.5" />
                  )}
                  {sortOrder}
                </Button>
              </div>
            </div>
          </div>

          {/* Problem Table / States */}
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {isLoading ? (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-12">Status</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead className="w-28 text-right">Acceptance</TableHead>
                    <TableHead className="w-28 text-right">Difficulty</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <TableRow key={idx} className="even:bg-elevated/40">
                      <TableCell>
                        <Skeleton className="size-4 rounded-full" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-48 sm:w-72" />
                      </TableCell>
                      <TableCell className="text-right">
                        <Skeleton className="ml-auto h-4 w-12" />
                      </TableCell>
                      <TableCell className="text-right">
                        <Skeleton className="ml-auto h-4 w-14" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : activeError ? (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
                <AlertCircle className="size-8 text-destructive" />
                <p className="text-sm text-foreground">{activeError}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRetry}
                >
                  <RefreshCw className="size-3.5" />
                  Retry
                </Button>
              </div>
            ) : filteredProblems.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
                <p className="text-sm text-muted-foreground">
                  {allProblems.length === 0 && !searchInput.trim()
                    ? "The arena is empty. Be the first to create a challenge."
                    : "No problems match your current search or filter."}
                </p>
                {(searchInput.trim() ||
                  difficultyFilter !== "All" ||
                  sortBasis !== "default") && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={clearFilters}
                  >
                    Clear filters
                  </Button>
                )}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-14 pl-4">Status</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead className="w-28 text-right">Acceptance</TableHead>
                    <TableHead className="w-28 pr-4 text-right">
                      Difficulty
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProblems.map((problem, index) => {
                    const isSolved = solvedIds.has(problem._id);
                    return (
                      <TableRow
                        key={problem._id}
                        className="even:bg-elevated/40 hover:bg-elevated/70"
                      >
                        <TableCell className="pl-4">
                          {isSolved ? (
                            <Check
                              className="size-4 text-[#34d399]"
                              aria-label="Solved"
                            />
                          ) : null}
                        </TableCell>
                        <TableCell className="max-w-0 truncate">
                          <Link
                            to={`/problem/${problem._id}`}
                            className="font-medium text-foreground transition-colors hover:text-[#6366f1]"
                          >
                            {index + 1}. {problem.title}
                          </Link>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">
                          {formatAcceptance(
                            problem.accepted,
                            problem.submissions
                          )}
                        </TableCell>
                        <TableCell className="pr-4 text-right">
                          <DifficultyText difficulty={problem.difficulty} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </div>

          {!isLoading && !activeError && (
            <p className="text-xs text-muted-foreground">
              Showing {filteredProblems.length}{" "}
              {filteredProblems.length === 1 ? "problem" : "problems"}
            </p>
          )}
        </section>

        {/* Sidebar (lg+) */}
        <aside className="hidden lg:flex lg:flex-col gap-5 sticky top-20">
          {/* Your progress card */}
          <div className="rounded-xl border border-border bg-card p-5 space-y-5">
            <h2 className="text-sm font-semibold text-foreground">
              Your progress
            </h2>

            {fetchLoading || historyLoading ? (
              <div className="space-y-4">
                <Skeleton className="mx-auto size-28 rounded-full" />
                <div className="space-y-2.5">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col items-center">
                  <ProgressRing
                    solved={progressStats.solved}
                    total={progressStats.total}
                    size={112}
                    strokeWidth={8}
                    labelClassName="text-lg"
                  />
                  <span className="mt-2 text-xs text-muted-foreground">
                    Solved
                  </span>
                </div>

                <div className="space-y-3">
                  {DIFFICULTY_BARS.map(({ key, label, color }) => {
                    const { solved, total } = progressStats.counts[key];
                    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
                    return (
                      <div key={key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span style={{ color }} className="font-medium">
                            {label}
                          </span>
                          <span className="font-mono text-muted-foreground">
                            {solved} / {total}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Recent submissions card */}
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-semibold text-foreground">
              Recent submissions
            </h2>

            {historyLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-10 w-full" />
                ))}
              </div>
            ) : recentSubmissions.length === 0 ? (
              <p className="text-xs leading-relaxed text-muted-foreground">
                No submissions yet. Pick a problem and enter the arena.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {recentSubmissions.map((sub) => {
                  const dotColor =
                    VERDICT_DOT_COLORS[sub.state] || "bg-zinc-500";
                  return (
                    <li
                      key={sub._id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-elevated/40 px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={cn("size-2 shrink-0 rounded-full", dotColor)}
                          title={sub.state}
                          aria-label={sub.state}
                        />
                        <Link
                          to={`/submission/${sub._id}`}
                          className="truncate text-xs font-medium text-foreground transition-colors hover:text-[#6366f1]"
                        >
                          {sub.problemId?.title || "Untitled problem"}
                        </Link>
                      </div>
                      <span className="shrink-0 text-[11px] text-muted-foreground whitespace-nowrap">
                        {formatRelativeTime(sub.createdAt)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </Layout>
  );
}
