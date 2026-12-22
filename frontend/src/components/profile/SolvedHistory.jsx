import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { DifficultyText } from "@/components/DifficultyText";
import { VerdictBadge } from "@/components/VerdictBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatRelativeTime } from "@/lib/formatTime";

export function SolvedHistory({ history = [], isOwnProfile = false }) {
  if (!history.length) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
        <p className="text-sm text-muted-foreground">No submissions yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="pl-4">Problem</TableHead>
            <TableHead>Difficulty</TableHead>
            <TableHead>Verdict</TableHead>
            <TableHead className="text-right">Submitted</TableHead>
            {isOwnProfile && (
              <TableHead className="w-20 pr-4 text-right">Details</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {history.map((sub) => {
            const problem =
              sub?.problemId && typeof sub.problemId === "object"
                ? sub.problemId
                : null;
            return (
              <TableRow
                key={sub._id}
                className="even:bg-elevated/40 hover:bg-elevated/70"
              >
                <TableCell className="max-w-0 truncate pl-4">
                  {problem?._id ? (
                    <Link
                      to={`/problem/${problem._id}`}
                      className="font-medium text-foreground transition-colors hover:text-[#6366f1]"
                    >
                      {problem.title || "Untitled problem"}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">
                      Deleted problem
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  {problem?.difficulty ? (
                    <DifficultyText difficulty={problem.difficulty} />
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <VerdictBadge verdict={sub.state} />
                </TableCell>
                <TableCell className="text-right text-xs text-muted-foreground">
                  {formatRelativeTime(sub.createdAt)}
                </TableCell>
                {isOwnProfile && (
                  <TableCell className="pr-4 text-right">
                    <Link
                      to={`/submission/${sub._id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#6366f1] hover:text-[#818cf8] underline-offset-4 hover:underline"
                    >
                      View
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </Link>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
