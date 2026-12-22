import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useMyHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/get-coding-history");
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setHistory(list);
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
        const res = await api.get("/get-coding-history");
        if (active) {
          setHistory(Array.isArray(res.data?.data) ? res.data.data : []);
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

  return { history, loading, error, refetch: fetchHistory };
}
