import { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { Loader2, Play, RotateCcw } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { LANGUAGES } from "@/lib/languages";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function EditorPane({
  language,
  onLanguageChange,
  code,
  onCodeChange,
  onResetCode,
  onSubmit,
  submitting,
}) {
  const { theme } = useTheme();
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const submitRef = useRef(onSubmit);

  useEffect(() => {
    submitRef.current = onSubmit;
  }, [onSubmit]);

  const handleEditorMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      submitRef.current?.();
    });
  };

  const handleKeyDown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      submitRef.current?.();
    }
  };

  const handleConfirmReset = () => {
    onResetCode();
    setResetDialogOpen(false);
  };

  return (
    <div
      className="flex h-full flex-col bg-background"
      onKeyDown={handleKeyDown}
    >
      {/* Editor Toolbar */}
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-card px-3">
        <Select value={language} onValueChange={onLanguageChange}>
          <SelectTrigger
            size="sm"
            aria-label="Select programming language"
            className="w-[118px] sm:w-[140px] bg-elevated font-medium"
          >
            <SelectValue placeholder="Language" />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang.value} value={lang.value}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setResetDialogOpen(true)}
              aria-label="Reset code"
              disabled={submitting}
            >
              <RotateCcw className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Reset code</TooltipContent>
        </Tooltip>

        <Button
          type="button"
          size="sm"
          onClick={onSubmit}
          disabled={submitting || !code.trim()}
          className="bg-[#6366f1] hover:bg-[#818cf8] text-white"
        >
          {submitting ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              Judging...
            </>
          ) : (
            <>
              <Play className="size-3.5 fill-current" />
              Submit
            </>
          )}
        </Button>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={(val) => onCodeChange(val ?? "")}
          onMount={handleEditorMount}
          theme={theme === "dark" ? "vs-dark" : "vs"}
          options={{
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

      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="bg-card border-border sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset code?</DialogTitle>
            <DialogDescription>
              This will restore the starter template for the current language and
              replace your current code.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmReset}
            >
              Reset code
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
