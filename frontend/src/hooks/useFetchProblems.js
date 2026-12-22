import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useFetchProblems() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProblems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/get-all-problems");
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setProblems(list);
      return list;
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const res = await api.get("/get-all-problems");
        if (active) {
          setProblems(Array.isArray(res.data?.data) ? res.data.data : []);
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
  }, []);

  return { problems, setProblems, loading, error, refetch: fetchProblems };
}
