import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useUserProfile(userId) {
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState("");
  const [statusCode, setStatusCode] = useState(null);

  const fetchUserProfile = useCallback(async () => {
    if (!userId) return null;
    setLoading(true);
    setError("");
    setStatusCode(null);
    try {
      const res = await api.get(`/get-user/${userId}`);
      const payload = res.data?.data ?? {};
      setProfile(payload.user ?? null);
      setHistory(Array.isArray(payload.history) ? payload.history : []);
      return payload;
    } catch (err) {
      setStatusCode(err?.response?.status ?? null);
      setError(getErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;

    (async () => {
      try {
        const res = await api.get(`/get-user/${userId}`);
        if (active) {
          const payload = res.data?.data ?? {};
          setProfile(payload.user ?? null);
          setHistory(Array.isArray(payload.history) ? payload.history : []);
          setError("");
          setStatusCode(null);
        }
      } catch (err) {
        if (active) {
          setStatusCode(err?.response?.status ?? null);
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
  }, [userId]);

  return { profile, history, loading, error, statusCode, refetch: fetchUserProfile };
}
