import { useCallback, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useSubmitProblem() {
  const [loading, setLoading] = useState(false);

  const submitProblem = useCallback(async (formData) => {
    setLoading(true);
    try {
      const res = await api.post("/submit-problem", formData);
      return res.data?.data ?? null;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  return { submitProblem, loading };
}
