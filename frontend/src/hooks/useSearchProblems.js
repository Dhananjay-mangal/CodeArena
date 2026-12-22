import { useCallback, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useSearchProblems() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchProblems = useCallback(async (query) => {
    const trimmed = typeof query === "string" ? query.trim() : "";
    if (!trimmed) {
      return [];
    }

    setLoading(true);
    setError("");
    try {
      const res = await api.post("/search-problem", { query: trimmed });
      return Array.isArray(res.data?.data) ? res.data.data : [];
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { searchProblems, loading, error };
}
