import { useCallback, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useChangeUserRole() {
  const [loading, setLoading] = useState(false);

  const changeUserRole = useCallback(async (userId, role) => {
    setLoading(true);
    try {
      const res = await api.post("/change-role", {
        user_id: userId,
        role,
      });
      return res.data?.data ?? null;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  return { changeUserRole, loading };
}
