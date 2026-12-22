import { useCallback, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useUpdateDetails() {
  const [loading, setLoading] = useState(false);

  const updateDetails = useCallback(async (payload) => {
    setLoading(true);
    try {
      const res = await api.patch("/update-profile", payload);
      return res.data?.data ?? null;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  return { updateDetails, loading };
}
