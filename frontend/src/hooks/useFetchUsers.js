import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useFetchUsers(enabled = true) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/get-all-users");
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setUsers(list);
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
        const res = await api.get("/get-all-users");
        if (active) {
          setUsers(Array.isArray(res.data?.data) ? res.data.data : []);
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

  return { users, setUsers, loading, error, refetch: fetchUsers };
}
