import { useCallback, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useSortProblems() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sortProblems = useCallback(async (basis, order) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/sort-problem", { basis, order });
      return Array.isArray(res.data?.data) ? res.data.data : [];
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { sortProblems, loading, error };
}
