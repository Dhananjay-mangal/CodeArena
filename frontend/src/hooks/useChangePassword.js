import { useCallback, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useChangePassword() {
  const [loading, setLoading] = useState(false);

  const changePassword = useCallback(async ({ oldPassword, newPassword }) => {
    setLoading(true);
    try {
      const res = await api.patch("/change-password", {
        oldPassword,
        newPassword,
      });
      return res.data;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  return { changePassword, loading };
}
