import { useCallback, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useRunCode() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runCode = useCallback(async ({ language, code, problemId }) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/run-code", {
        language,
        code,
        problem_id: problemId,
      });
      const data = res.data?.data ?? null;
      setResult(data);
      return data;
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const resetResult = useCallback(() => {
    setResult(null);
    setError("");
  }, []);

  return { runCode, result, loading, error, resetResult };
}
