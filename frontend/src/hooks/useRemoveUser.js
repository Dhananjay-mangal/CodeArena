import { useCallback, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useRemoveUser() {
  const [loading, setLoading] = useState(false);

  const removeUser = useCallback(async (userId) => {
    setLoading(true);
    try {
      const res = await api.delete(`/remove-acc/${userId}`);
      return res.data?.data ?? null;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  return { removeUser, loading };
}
