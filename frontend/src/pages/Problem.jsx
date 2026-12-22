import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { ConsolePane } from "@/components/problem/ConsolePane";
import { EditorPane } from "@/components/problem/EditorPane";
import { ProblemPane } from "@/components/problem/ProblemPane";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { useHistory } from "@/hooks/useHistory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useProblem } from "@/hooks/useProblem";
import { useRunCode } from "@/hooks/useRunCode";
import { useSolutions } from "@/hooks/useSolutions";
import { STARTER_TEMPLATES } from "@/lib/languages";
import { cn } from "@/lib/utils";

const DEFAULT_LANGUAGE = "cpp";

function storageKey(problemId, language) {
  return `codearena:code:${problemId}:${language}`;
}

function loadSavedCode(problemId, language) {
  try {
    const saved = localStorage.getItem(storageKey(problemId, language));
    return saved !== null ? saved : STARTER_TEMPLATES[language] || "";
  } catch {
    return STARTER_TEMPLATES[language] || "";
  }
}

export default function Problem() {
  const { id } = useParams();
  return <ProblemWorkspace key={id} id={id} />;
}

function ProblemWorkspace({ id }) {
  const {
    problem,
    loading: problemLoading,
    error: problemError,
    refetch: refetchProblem,
  } = useProblem(id);
  usePageTitle(problem?.title || "Problem");
  const {
    solutions,
    loading: solutionsLoading,
    error: solutionsError,
    refetch: refetchSolutions,
  } = useSolutions(id);
  const {
    submissions,
    loading: submissionsLoading,
    error: submissionsError,
    refetch: refetchSubmissions,
  } = useHistory(id);
  const {
    runCode,
    result,
    loading: running,
    error: runError,
  } = useRunCode();

  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [code, setCode] = useState(() => loadSavedCode(id, DEFAULT_LANGUAGE));
  const [activeLeftTab, setActiveLeftTab] = useState("description");
  const [mobilePane, setMobilePane] = useState("description");
  const [isConsoleCollapsed, setIsConsoleCollapsed] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 1024px)").matches
      : true
  );

  const consolePanelRef = useRef(null);

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => setIsDesktop(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    setCode(loadSavedCode(id, nextLang));
  };

  const handleCodeChange = (nextCode) => {
    setCode(nextCode);
    try {
      localStorage.setItem(storageKey(id, language), nextCode);
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleResetCode = () => {
    const starter = STARTER_TEMPLATES[language] || "";
    setCode(starter);
    try {
      localStorage.setItem(storageKey(id, language), starter);
    } catch {
      // Ignore storage quota issues
    }
    toast.success("Starter template restored");
  };

  const handleToggleConsole = () => {
    if (isDesktop && consolePanelRef.current) {
      if (isConsoleCollapsed) {
        consolePanelRef.current.expand();
      } else {
        consolePanelRef.current.collapse();
      }
      return;
    }
    setIsConsoleCollapsed((prev) => !prev);
  };

  const handleSubmit = useCallback(async () => {
    if (running || !code.trim()) return;

    if (isConsoleCollapsed) {
      if (isDesktop && consolePanelRef.current) {
        consolePanelRef.current.expand();
      } else {
        setIsConsoleCollapsed(false);
      }
    }

    try {
      const res = await runCode({ language, code, problemId: id });
      refetchSubmissions();
      if (res?.verdict === "Accepted") {
        refetchProblem();
        refetchSolutions();
      }
    } catch (err) {
      toast.error(err.message);
      refetchSubmissions();
    }
  }, [
    running,
    code,
    language,
    id,
    isConsoleCollapsed,
    isDesktop,
    runCode,
    refetchSubmissions,
    refetchProblem,
    refetchSolutions,
  ]);

  const problemPaneProps = {
    problem,
    problemLoading,
    problemError,
    onRetryProblem: refetchProblem,
    solutions,
    solutionsLoading,
    solutionsError,
    onRetrySolutions: refetchSolutions,
    submissions,
    submissionsLoading,
    submissionsError,
    onRetrySubmissions: refetchSubmissions,
    activeTab: activeLeftTab,
    onTabChange: setActiveLeftTab,
  };

  const editorPaneProps = {
    language,
    onLanguageChange: handleLanguageChange,
    code,
    onCodeChange: handleCodeChange,
    onResetCode: handleResetCode,
    onSubmit: handleSubmit,
    submitting: running,
  };

  const consolePaneProps = {
    result,
    running,
    error: runError,
    isCollapsed: isConsoleCollapsed,
    onToggleCollapse: handleToggleConsole,
  };

  return (
    <Layout fullHeight>
      {isDesktop ? (
        <ResizablePanelGroup orientation="horizontal" className="h-full w-full">
          <ResizablePanel
            defaultSize="45%"
            minSize="30%"
            className="min-h-0 overflow-hidden"
          >
            <ProblemPane {...problemPaneProps} />
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel
            defaultSize="55%"
            minSize="30%"
            className="min-h-0 overflow-hidden"
          >
            <ResizablePanelGroup orientation="vertical" className="h-full w-full">
              <ResizablePanel
                defaultSize="65%"
                minSize="25%"
                className="min-h-0 overflow-hidden"
              >
                <EditorPane {...editorPaneProps} />
              </ResizablePanel>

              <ResizableHandle withHandle />

              <ResizablePanel
                panelRef={consolePanelRef}
                defaultSize="35%"
                minSize="15%"
                collapsible
                collapsedSize={40}
                className="min-h-0 overflow-hidden"
                onResize={(panelSize) => {
                  setIsConsoleCollapsed(panelSize.inPixels <= 48);
                }}
              >
                <ConsolePane {...consolePaneProps} />
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        <div className="flex h-full flex-col">
          <div className="shrink-0 border-b border-border bg-card px-4 py-2">
            <div
              className="grid grid-cols-2 rounded-lg border border-border bg-elevated p-1"
              role="tablist"
              aria-label="Workspace view"
            >
              {[
                { key: "description", label: "Description" },
                { key: "code", label: "Code" },
              ].map((item) => {
                const active = mobilePane === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMobilePane(item.key)}
                    className={cn(
                      "rounded-md py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-[#6366f1] text-white"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0">
            {mobilePane === "description" ? (
              <ProblemPane {...problemPaneProps} />
            ) : (
              <div className="flex h-full flex-col">
                <div className="flex-1 min-h-[240px]">
                  <EditorPane {...editorPaneProps} />
                </div>
                <div
                  className={cn(
                    "border-t border-border transition-all",
                    isConsoleCollapsed ? "h-10 shrink-0" : "h-64 shrink-0"
                  )}
                >
                  <ConsolePane {...consolePaneProps} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
