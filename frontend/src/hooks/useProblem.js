import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useProblem(problemId) {
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProblem = useCallback(async () => {
    if (!problemId) return null;
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/get-problem/${problemId}`);
      const data = res.data?.data ?? null;
      setProblem(data);
      return data;
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [problemId]);

  useEffect(() => {
    if (!problemId) return;
    let active = true;

    (async () => {
      try {
        const res = await api.get(`/get-problem/${problemId}`);
        if (active) {
          setProblem(res.data?.data ?? null);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [problemId]);

  return { problem, loading, error, refetch: fetchProblem };
}
