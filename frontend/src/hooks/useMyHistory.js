import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useMyHistory(enabled = true) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(Boolean(enabled));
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
    if (!enabled) return;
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
  }, [enabled]);

  return { history, loading, error, refetch: fetchHistory };
}
