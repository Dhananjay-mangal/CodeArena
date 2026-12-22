import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useSubmissionDetails(submissionId) {
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusCode, setStatusCode] = useState(null);

  const fetchSubmission = useCallback(async () => {
    if (!submissionId) return null;
    setLoading(true);
    setError("");
    setStatusCode(null);
    try {
      const res = await api.get(`/get-sub/${submissionId}`);
      const data = res.data?.data ?? null;
      setSubmission(data);
      return data;
    } catch (err) {
      setStatusCode(err?.response?.status ?? null);
      setError(getErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, [submissionId]);

  useEffect(() => {
    if (!submissionId) return;
    let active = true;

    (async () => {
      try {
        const res = await api.get(`/get-sub/${submissionId}`);
        if (active) {
          setSubmission(res.data?.data ?? null);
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
  }, [submissionId]);

  return {
    submission,
    loading,
    error,
    statusCode,
    refetch: fetchSubmission,
  };
}
