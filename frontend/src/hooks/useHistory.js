import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useHistory(problemId) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = useCallback(async () => {
    if (!problemId) return null;
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/get-history", { problem_id: problemId });
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setSubmissions(list);
      return list;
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
        const res = await api.post("/get-history", { problem_id: problemId });
        if (active) {
          setSubmissions(Array.isArray(res.data?.data) ? res.data.data : []);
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

  return { submissions, loading, error, refetch: fetchHistory };
}
