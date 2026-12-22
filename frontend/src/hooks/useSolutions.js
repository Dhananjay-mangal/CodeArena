import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useSolutions(problemId) {
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSolutions = useCallback(async () => {
    if (!problemId) return null;
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/get-solution/${problemId}`);
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setSolutions(list);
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
        const res = await api.get(`/get-solution/${problemId}`);
        if (active) {
          setSolutions(Array.isArray(res.data?.data) ? res.data.data : []);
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

  return { solutions, loading, error, refetch: fetchSolutions };
}
