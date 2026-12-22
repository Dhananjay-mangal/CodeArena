import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { FileText, Info, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useSubmitProblem } from "@/hooks/useSubmitProblem";

const EXAMPLE_INPUT = `3
1 2
10 20
-5 8`;

const EXAMPLE_OUTPUT = `3
30
3`;

export default function SubmitProblem() {
  usePageTitle("Create Challenge");
  const { user } = useAuth();
  const { submitProblem, loading } = useSubmitProblem();

  const [testcasesFile, setTestcasesFile] = useState(null);
  const [expectedFile, setExpectedFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [fileErrors, setFileErrors] = useState({ testcases: "", expected: "" });
  const [serverError, setServerError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: "",
      problem: "",
      difficulty: "Easy",
      time_limit: 1,
      memory_limit: 256,
      input_lines: 1,
      output_lines: 1,
    },
  });

  const handleTestcasesChange = (event) => {
    const file = event.target.files?.[0] || null;
    setTestcasesFile(file);
    setFileErrors((prev) => ({ ...prev, testcases: "" }));
    setServerError("");
  };

  const handleExpectedChange = (event) => {
    const file = event.target.files?.[0] || null;
    setExpectedFile(file);
    setFileErrors((prev) => ({ ...prev, expected: "" }));
    setServerError("");
  };

  const clearTestcases = () => {
    setTestcasesFile(null);
    setFileInputKey((k) => k + 1);
  };

  const clearExpected = () => {
    setExpectedFile(null);
    setFileInputKey((k) => k + 1);
  };

  const onSubmit = async (data) => {
    setServerError("");

    const nextFileErrors = {
      testcases: testcasesFile ? "" : "Test cases file (.txt) is required",
      expected: expectedFile ? "" : "Expected output file (.txt) is required",
    };

    if (nextFileErrors.testcases || nextFileErrors.expected) {
      setFileErrors(nextFileErrors);
      return;
    }

    const formData = new FormData();
    formData.append("title", data.title.trim());
    formData.append("problem", data.problem.trim());
    formData.append("difficulty", data.difficulty);
    formData.append("time_limit", String(data.time_limit));
    formData.append("memory_limit", String(data.memory_limit));
    formData.append("input_lines", String(data.input_lines));
    formData.append("output_lines", String(data.output_lines));
    formData.append("testcases", testcasesFile);
    formData.append("expected", expectedFile);

    try {
      const created = await submitProblem(formData);
      if (created?.State === "Accepted") {
        toast.success("Problem published");
      } else {
        toast.success("Problem sent to admin for review");
      }
      reset();
      clearTestcases();
      clearExpected();
      setFileErrors({ testcases: "", expected: "" });
    } catch (err) {
      setServerError(err.message);
      toast.error(err.message);
    }
  };

  const isAdmin = user?.role === "admin";

  return (
    <Layout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-foreground">
            Create a Challenge
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAdmin
              ? "As an admin your problem goes live immediately."
              : "Write a problem for the arena. An admin reviews it before it goes live."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-start">
          {/* Form Card */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="rounded-xl border border-border bg-card p-6 space-y-5"
          >
            <div className="space-y-2">
              <Label htmlFor="challenge-title">Title</Label>
              <Input
                id="challenge-title"
                type="text"
                placeholder="e.g. Two Sum"
                aria-invalid={Boolean(errors.title)}
                {...register("title", {
                  required: "Title is required",
                  validate: (val) =>
                    val.trim().length > 0 || "Title is required",
                })}
              />
              {errors.title && (
                <p className="text-xs text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="challenge-statement">Problem statement</Label>
              <Textarea
                id="challenge-statement"
                rows={8}
                placeholder="Describe the problem, input format, output format, and constraints..."
                className="min-h-[190px] leading-relaxed"
                aria-invalid={Boolean(errors.problem)}
                {...register("problem", {
                  required: "Problem statement is required",
                  validate: (val) =>
                    val.trim().length > 0 || "Problem statement is required",
                })}
              />
              {errors.problem && (
                <p className="text-xs text-destructive">
                  {errors.problem.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="challenge-difficulty">Difficulty</Label>
                <Controller
                  name="difficulty"
                  control={control}
                  rules={{ required: "Difficulty is required" }}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="challenge-difficulty"
                        className="w-full"
                        aria-invalid={Boolean(errors.difficulty)}
                      >
                        <SelectValue placeholder="Select difficulty" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Easy">Easy</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.difficulty && (
                  <p className="text-xs text-destructive">
                    {errors.difficulty.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="time_limit">Time limit (s)</Label>
                <Input
                  id="time_limit"
                  type="number"
                  min={1}
                  step="any"
                  aria-invalid={Boolean(errors.time_limit)}
                  {...register("time_limit", {
                    required: "Time limit is required",
                    valueAsNumber: true,
                    min: { value: 1, message: "Minimum is 1s" },
                  })}
                />
                {errors.time_limit && (
                  <p className="text-xs text-destructive">
                    {errors.time_limit.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="memory_limit">Memory limit (MB)</Label>
                <Input
                  id="memory_limit"
                  type="number"
                  min={16}
                  step="1"
                  aria-invalid={Boolean(errors.memory_limit)}
                  {...register("memory_limit", {
                    required: "Memory limit is required",
                    valueAsNumber: true,
                    min: { value: 16, message: "Minimum is 16 MB" },
                  })}
                />
                {errors.memory_limit && (
                  <p className="text-xs text-destructive">
                    {errors.memory_limit.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="input_lines">Input lines per test case</Label>
                <Input
                  id="input_lines"
                  type="number"
                  min={1}
                  step="1"
                  aria-invalid={Boolean(errors.input_lines)}
                  {...register("input_lines", {
                    required: "Input lines is required",
                    valueAsNumber: true,
                    min: { value: 1, message: "Minimum is 1 line" },
                  })}
                />
                {errors.input_lines && (
                  <p className="text-xs text-destructive">
                    {errors.input_lines.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="output_lines">Output lines per test case</Label>
                <Input
                  id="output_lines"
                  type="number"
                  min={1}
                  step="1"
                  aria-invalid={Boolean(errors.output_lines)}
                  {...register("output_lines", {
                    required: "Output lines is required",
                    valueAsNumber: true,
                    min: { value: 1, message: "Minimum is 1 line" },
                  })}
                />
                {errors.output_lines && (
                  <p className="text-xs text-destructive">
                    {errors.output_lines.message}
                  </p>
                )}
              </div>
            </div>

            {/* File Inputs */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="testcases-file">Test cases file (.txt)</Label>
                <label
                  htmlFor="testcases-file"
                  className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-elevated/40 px-3 text-xs font-medium text-foreground transition-colors hover:bg-elevated focus-within:ring-2 focus-within:ring-ring"
                >
                  <Upload className="size-3.5 text-muted-foreground" />
                  <span>
                    {testcasesFile ? "Replace testcases.txt" : "Upload .txt file"}
                  </span>
                  <input
                    key={`tc-${fileInputKey}`}
                    id="testcases-file"
                    type="file"
                    accept=".txt,text/plain"
                    onChange={handleTestcasesChange}
                    className="sr-only"
                  />
                </label>

                {testcasesFile && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs">
                    <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-mono text-foreground">
                      <FileText className="size-3.5 shrink-0 text-[#6366f1]" />
                      <span className="truncate">{testcasesFile.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={clearTestcases}
                      aria-label="Remove test cases file"
                      className="shrink-0 text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                )}

                {fileErrors.testcases && (
                  <p className="text-xs text-destructive">
                    {fileErrors.testcases}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="expected-file">Expected output file (.txt)</Label>
                <label
                  htmlFor="expected-file"
                  className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-elevated/40 px-3 text-xs font-medium text-foreground transition-colors hover:bg-elevated focus-within:ring-2 focus-within:ring-ring"
                >
                  <Upload className="size-3.5 text-muted-foreground" />
                  <span>
                    {expectedFile ? "Replace expected.txt" : "Upload .txt file"}
                  </span>
                  <input
                    key={`exp-${fileInputKey}`}
                    id="expected-file"
                    type="file"
                    accept=".txt,text/plain"
                    onChange={handleExpectedChange}
                    className="sr-only"
                  />
                </label>

                {expectedFile && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs">
                    <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-mono text-foreground">
                      <FileText className="size-3.5 shrink-0 text-[#6366f1]" />
                      <span className="truncate">{expectedFile.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={clearExpected}
                      aria-label="Remove expected output file"
                      className="shrink-0 text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                )}

                {fileErrors.expected && (
                  <p className="text-xs text-destructive">
                    {fileErrors.expected}
                  </p>
                )}
              </div>
            </div>

            {serverError && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                {serverError}
              </div>
            )}

            <div className="flex justify-end pt-1">
              <Button
                type="submit"
                disabled={loading}
                className="bg-[#6366f1] hover:bg-[#818cf8] text-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Submit challenge"
                )}
              </Button>
            </div>
          </form>

          {/* Info Card */}
          <aside className="rounded-xl border border-border bg-card p-5 space-y-4 lg:sticky lg:top-20">
            <div className="flex items-center gap-2">
              <Info className="size-4 text-[#6366f1]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-foreground">
                File format
              </h2>
            </div>

            <div className="space-y-2.5 text-xs leading-relaxed text-muted-foreground">
              <p>
                Line 1 of the test cases file must hold the number of test
                cases. Each case then takes exactly{" "}
                <span className="font-mono text-foreground">input_lines</span>{" "}
                lines. The entire file (including line 1) is fed directly to the
                program&apos;s standard input.
              </p>
              <p>
                The expected output file must contain exactly{" "}
                <span className="font-mono text-foreground">output_lines</span>{" "}
                lines per case, with no count line at the top.
              </p>
            </div>

            <div className="space-y-3 border-t border-border pt-3">
              <p className="text-xs font-medium text-foreground">
                Example (3 cases of &apos;a b&apos;,{" "}
                <span className="font-mono">input_lines=1</span>,{" "}
                <span className="font-mono">output_lines=1</span>)
              </p>

              <div className="space-y-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  testcases.txt
                </span>
                <pre className="rounded-lg border border-border bg-elevated p-3 font-mono text-xs text-foreground">
                  {EXAMPLE_INPUT}
                </pre>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  expected.txt
                </span>
                <pre className="rounded-lg border border-border bg-elevated p-3 font-mono text-xs text-foreground">
                  {EXAMPLE_OUTPUT}
                </pre>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
