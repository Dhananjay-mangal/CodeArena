import { useCallback, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useSearchUsers() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchUsers = useCallback(async (query) => {
    const trimmed = typeof query === "string" ? query.trim() : "";
    if (!trimmed) {
      return [];
    }

    setLoading(true);
    setError("");
    try {
      const res = await api.get("/search-user", {
        params: { query: trimmed },
      });
      return Array.isArray(res.data?.data) ? res.data.data : [];
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { searchUsers, loading, error };
}
