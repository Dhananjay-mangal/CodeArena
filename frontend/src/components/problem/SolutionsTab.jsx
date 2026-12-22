import { useState } from "react";
import { AlertCircle, Check, Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelativeTime } from "@/lib/formatTime";
import { LANGUAGE_LABELS } from "@/lib/languages";

export function SolutionsTab({ solutions, loading, error, onRetry }) {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = async (id, code) => {
    try {
      await navigator.clipboard.writeText(code || "");
      setCopiedId(id);
      toast.success("Code copied");
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1500);
    } catch {
      toast.error("Failed to copy code");
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-12 w-full rounded-lg" />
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

  if (!solutions.length) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        No accepted solutions yet. Be the first.
      </p>
    );
  }

  return (
    <Accordion type="single" collapsible className="space-y-2">
      {solutions.map((sol) => {
        const langLabel = LANGUAGE_LABELS[sol.language] || sol.language || "Code";
        const isCopied = copiedId === sol._id;
        return (
          <AccordionItem
            key={sol._id}
            value={sol._id}
            className="rounded-xl border border-border bg-card px-4 last:border-b"
          >
            <AccordionTrigger className="hover:no-underline py-3">
              <div className="flex flex-wrap items-center gap-2 text-left">
                <span className="text-sm font-medium text-foreground">
                  @{sol.writer?.username || "anonymous"}
                </span>
                <Badge variant="secondary" className="font-mono text-[11px]">
                  {langLabel}
                </Badge>
                <span className="text-xs text-muted-foreground font-normal">
                  {formatRelativeTime(sol.createdAt)}
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <div className="relative rounded-lg border border-border bg-elevated">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => handleCopy(sol._id, sol.code)}
                  aria-label="Copy solution code"
                  className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"
                >
                  {isCopied ? (
                    <Check className="size-3.5 text-[#34d399]" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </Button>
                <pre className="overflow-x-auto p-3 pr-10 font-mono text-xs leading-relaxed text-foreground">
                  <code>{sol.code}</code>
                </pre>
              </div>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
