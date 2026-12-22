import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, RefreshCw } from "lucide-react";
import { VerdictBadge } from "@/components/VerdictBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatRelativeTime } from "@/lib/formatTime";

export function SubmissionsTab({ submissions, loading, error, onRetry }) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="space-y-2.5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Skeleton key={idx} className="h-10 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
        <AlertCircle className="size-7 text-destructive" />
        <p className="text-sm text-foreground">{error}</p>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="size-3.5" />
          Retry
        </Button>
      </div>
    );
  }

  if (!submissions.length) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        You have not submitted anything for this problem yet.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Verdict</TableHead>
            <TableHead className="text-right">Runtime</TableHead>
            <TableHead className="text-right">Memory</TableHead>
            <TableHead className="text-right">Submitted</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {submissions.map((sub) => (
            <TableRow
              key={sub._id}
              onClick={() => navigate(`/submission/${sub._id}`)}
              className="cursor-pointer even:bg-elevated/40 hover:bg-elevated/70"
            >
              <TableCell>
                <Link
                  to={`/submission/${sub._id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
                >
                  <VerdictBadge verdict={sub.state} />
                </Link>
              </TableCell>
              <TableCell className="text-right font-mono text-xs text-muted-foreground">
                {sub.fexec_time_wall != null
                  ? `${sub.fexec_time_wall} ms`
                  : "—"}
              </TableCell>
              <TableCell className="text-right font-mono text-xs text-muted-foreground">
                {sub.memory != null
                  ? `${Number(sub.memory).toFixed(1)} MB`
                  : "—"}
              </TableCell>
              <TableCell className="text-right text-xs text-muted-foreground">
                {formatRelativeTime(sub.createdAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
