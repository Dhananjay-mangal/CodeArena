import { useCallback, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useReviewProblem() {
  const [loading, setLoading] = useState(false);

  const reviewProblem = useCallback(async ({ problemId, decision }) => {
    setLoading(true);
    try {
      const res = await api.post("/accept-reject", {
        problem_id: problemId,
        decision,
      });
      return res.data?.data ?? null;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  return { reviewProblem, loading };
}
